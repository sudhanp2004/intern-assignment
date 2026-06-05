import io
from PIL import Image
from google import genai
from google.genai import types
from app.core.config import settings
from app.models.schemas import ExtractedClaimData

from typing import List, Dict
from google.genai import types

# Initialize the official modern Google GenAI Client
# It automatically picks up GEMINI_API_KEY from the environment/settings
client = genai.Client(api_key=settings.GEMINI_API_KEY)

async def analyze_claim_documents(images_bytes_list: List[Dict[str, any]], rag_policy_context: str) -> ExtractedClaimData:
    """
    Sends the medical document image and dynamic RAG policy context to Gemini 2.5 Flash.
    Enforces a strict structured JSON output matching the ExtractedClaimData schema.
    """
    try:
        # Load the raw bytes into a PIL Image for processing
        # image = Image.open(io.BytesIO(image_bytes))
        
        # Build the single-pass prompt combining extraction rules, RAG guidelines, and formatting schemas
        system_prompt = (
            "You are an expert medical insurance claims adjudication engine. "
            "Your job is to extract data from the provided document image and evaluate it "
            "against the accompanying Policy Context constraints.\n\n"
            "STRICT RULES:\n"
            "1. Extract patient info, treatment dates, provider details, and itemized lists accurately.\n"
            "2. Cross-reference all extracted data against the provided Policy Context to determine "
            "if any items match listed exclusions.\n"
            "3. Assess medical necessity: verify if the clinical diagnosis logically justifies the "
            "prescribed drugs, procedures, or diagnostic tests.\n"
            "4. Return structural results matching the requested JSON schema exactly."
            "5.Cross-reference the Patient's Diagnosis and Treatment against the POLICY CONTEXT below. You must medically evaluate if the treatment is a synonym for an excluded category (e.g., Bariatric/Obesity = Weight Loss). If it matches an exclusion, you MUST set `is_treatment_excluded` to true and provide the exact `exclusion_reason`."
            "6.Check the `pre_authorization_required` list in the POLICY CONTEXT. If the billed items include a procedure on that list (like an MRI Scan), you MUST set `requires_pre_auth` to true. If the receipt/prescription does NOT explicitly mention an approved authorization code, you MUST also set `missing_pre_auth` to true."
        )
        
        user_content = f"""
        POLICY CONTEXT (Retrieved rules for this claim context):
        -----------------------------------------------------
        {rag_policy_context}
        -----------------------------------------------------
        
        Please evaluate the attached medical document image according to the rules above.
        """

        contents = [user_content]

        for img_bytes in images_bytes_list:
            contents.append(
                    types.Part.from_bytes(
                    data=img_bytes["bytes"],
                    mime_type=img_bytes["mime_type"]
                )
            )

        # Execute the single-pass multimodal API call
        response = client.models.generate_content(
            model='gemini-2.5-flash',
            contents=contents,
            config=types.GenerateContentConfig(
                system_instruction=system_prompt,
                response_mime_type="application/json",
                response_schema=ExtractedClaimData,
                temperature=0.1, # Low temperature ensures highly predictable, deterministic evaluation
            )
        )
        
        # The modern SDK natively parses the structured JSON into our Pydantic model object
        # accessible via .parsed or validation
        if hasattr(response, 'parsed') and response.parsed:
            return response.parsed
        
        # Fallback parsing in case of unexpected structural anomalies
        return ExtractedClaimData.model_validate_json(response.text)

    except Exception as e:
        print(f"❌ Gemini Adjudication Call Failed: {str(e)}")
        raise RuntimeError(f"Failed to process document via Gemini AI: {str(e)}")