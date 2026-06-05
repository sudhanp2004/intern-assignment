from pydantic import BaseModel, Field
from typing import List, Optional, Literal
from datetime import date

# ---------------------------------------------------------
# 1. Gemini Extraction Output Schema
# (We force Gemini to output this exact structure)
# ---------------------------------------------------------
class ExtractedClaimData(BaseModel):
    patient_name: str = Field(description="Name of the patient on the document")
    treatment_date: str = Field(description="Date of treatment in YYYY-MM-DD format")
    doctor_name: str = Field(description="Name of the treating doctor")
    doctor_reg_no: str = Field(description="Doctor's medical registration number")
    diagnosis: str = Field(description="Primary diagnosis or reason for visit")
    procedures_conducted: List[str] = Field(description="List of tests or procedures done")
    medicines_prescribed: List[str] = Field(description="List of medicines prescribed")
    total_billed_amount: float = Field(description="Total amount billed in INR")
    
    # RAG Context Evaluations
    is_treatment_excluded: bool = Field(description="True if the treatment matches an exclusion in the policy")
    # FIX: Changed from Optional[str] to str, instructing the AI to pass "None" as text
    exclusion_reason: str = Field(description="If excluded, explain why based on policy. If not excluded, output 'None'.")
    
    is_medically_necessary: bool = Field(description="True if the tests/medicines are standard protocol for the diagnosis")
    medical_necessity_reasoning: str = Field(description="Brief explanation of the medical necessity decision")

    requires_pre_auth: bool = False
    missing_pre_auth: bool = False

# ---------------------------------------------------------
# 2. API Input Schema
# (What the frontend/Postman sends to our FastAPI route)
# ---------------------------------------------------------
class ClaimSubmission(BaseModel):
    member_id: str
    claim_amount: float
    cashless_request: bool = False
    hospital_name: Optional[str] = None
    # Note: Files (images/pdfs) will be handled via FastAPI UploadFile, not Pydantic

# ---------------------------------------------------------
# 3. Final Adjudication Output Schema
# (Matches the exact assignment requirement format)
# ---------------------------------------------------------
class AdjudicationResponse(BaseModel):
    claim_id: str
    decision: Literal["APPROVED", "REJECTED", "PARTIAL", "MANUAL_REVIEW"]
    approved_amount: float
    rejection_reasons: List[str]
    confidence_score: float
    notes: str
    next_steps: str
    cashless_approved: bool = False
    network_discount: float = 0.0