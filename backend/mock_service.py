import uuid
from typing import Optional


def _cid() -> str:
    return uuid.uuid4().hex[:8]


def _checklist(*items) -> list:
    return [
        {"id": _cid(), "text": text, "completed": False, "priority": priority}
        for text, priority in items
    ]


def get_mock_response(category: str, user_question: Optional[str] = None) -> dict:
    key = category.lower().split("/")[0].strip()
    mocks = {
        "bill": _bill,
        "insurance": _insurance,
        "government": _government,
        "school": _school,
        "medical": _medical,
        "legal": _legal,
        "work": _work,
        "product": _product,
        "home": _home,
        "other": _generic,
    }
    return mocks.get(key, _generic)()


def _bill() -> dict:
    return {
        "title": "Electric Bill — Upcoming Due Date Detected",
        "category": "Bill",
        "document_type": "Utility Bill",
        "summary": (
            "This appears to be a monthly electric bill from a utility provider. "
            "The balance shown is $184.22 with a due date approximately two weeks from the statement date. "
            "This is a DEMO response — your actual document was not analyzed. Enable AI mode to read your real bill."
        ),
        "urgency": "medium",
        "confidence": 0.72,
        "needs_human_review": False,
        "human_review_reason": "",
        "key_dates": [
            {"label": "Due Date", "date": "~2 weeks from statement date", "raw_text": "[DEMO]"},
            {"label": "Statement Date", "date": "This billing cycle", "raw_text": "[DEMO]"},
        ],
        "key_amounts": [
            {"label": "Amount Due", "amount": "$184.22", "raw_text": "[DEMO amount]"},
            {"label": "Previous Balance", "amount": "$0.00", "raw_text": "[DEMO]"},
        ],
        "important_details": [
            "Account number detected (not displayed for privacy)",
            "Service address included on statement",
            "Payment methods listed on back of bill",
        ],
        "possible_risks": [
            "Late payment may trigger a late fee",
            "Repeated late payments may result in service interruption notice",
        ],
        "recommended_next_step": (
            "Check your bank account to confirm whether this bill has already been paid, "
            "then log in to the utility portal to verify the current balance."
        ),
        "checklist": _checklist(
            ("Check bank account for a recent payment to this utility", "high"),
            ("Log into the utility provider's online portal to verify balance", "high"),
            ("Confirm the exact due date from the actual bill", "high"),
            ("Pay online, by mail, or set up a payment arrangement if needed", "medium"),
            ("Save or screenshot the payment confirmation number", "low"),
            ("Check whether auto-pay is already enabled to avoid future late fees", "low"),
        ),
        "draft_message": {
            "purpose": "Payment inquiry or dispute",
            "message": (
                "Hello,\n\n"
                "I am writing regarding my account [ACCOUNT NUMBER].\n"
                "I received a bill for $[AMOUNT] dated [DATE].\n\n"
                "I would like to [confirm the balance / dispute a charge / set up a payment plan].\n\n"
                "Please advise on the next steps.\n\n"
                "Thank you,\n[YOUR NAME]\n[PHONE / EMAIL]"
            ),
        },
        "verification_reminders": [
            "Always verify dates, amounts, names, account numbers, and contact details before taking action.",
            "Do not pay based on this demo — confirm all values from your original document.",
        ],
        "sensitive_information_detected": ["account number", "address"],
        "safety_disclaimer": (
            "DEMO MODE: This is a sample analysis. Your actual document was not read. "
            "Add an OpenAI API key to enable real document analysis."
        ),
    }


def _insurance() -> dict:
    return {
        "title": "Health Insurance Explanation of Benefits (EOB)",
        "category": "Insurance",
        "document_type": "Explanation of Benefits",
        "summary": (
            "This appears to be an Explanation of Benefits (EOB) from a health insurance provider. "
            "It shows what was billed, what your insurance covered, and what you may owe. "
            "An EOB is not a bill — a separate bill from the provider may follow. This is a DEMO response."
        ),
        "urgency": "medium",
        "confidence": 0.68,
        "needs_human_review": True,
        "human_review_reason": (
            "Insurance EOBs often contain billing codes and coverage decisions that benefit from "
            "professional review, especially if a significant amount is owed."
        ),
        "key_dates": [
            {"label": "Service Date", "date": "[DEMO — verify from document]", "raw_text": ""},
            {"label": "Claim Processed Date", "date": "[DEMO]", "raw_text": ""},
        ],
        "key_amounts": [
            {"label": "Amount Billed", "amount": "[DEMO — verify]", "raw_text": ""},
            {"label": "Insurance Paid", "amount": "[DEMO]", "raw_text": ""},
            {"label": "Your Responsibility", "amount": "[DEMO]", "raw_text": ""},
        ],
        "important_details": [
            "An EOB is NOT a bill — do not pay based on the EOB alone",
            "A separate bill from the healthcare provider may arrive later",
            "Review procedure codes to ensure they match services you actually received",
        ],
        "possible_risks": [
            "Insurance claims can be denied incorrectly — they are worth appealing",
            "Billing errors in medical claims are more common than most people realize",
        ],
        "recommended_next_step": (
            "Compare this EOB to any bill you receive from the healthcare provider. "
            "If amounts don't match, contact your insurance company before paying."
        ),
        "checklist": _checklist(
            ("Wait for a separate bill directly from the healthcare provider", "high"),
            ("Compare the EOB amounts to the provider's bill when it arrives", "high"),
            ("Verify the listed procedures match what you actually received", "high"),
            ("Check whether your deductible or out-of-pocket maximum applies", "medium"),
            ("Contact insurance if anything looks incorrect or was denied", "medium"),
            ("Keep this EOB and all correspondence for your records", "low"),
        ),
        "draft_message": {
            "purpose": "Insurance claim inquiry or appeal",
            "message": (
                "Hello,\n\n"
                "I am calling/writing regarding claim number [CLAIM NUMBER] processed on [DATE].\n"
                "My member ID is [MEMBER ID].\n\n"
                "I have a question about [the denied service / the amount I owe / a billing discrepancy].\n\n"
                "Please help me understand this EOB and advise on my options.\n\n"
                "Thank you,\n[YOUR NAME]"
            ),
        },
        "verification_reminders": [
            "Always verify dates, amounts, names, account numbers, and contact details before taking action.",
            "An EOB is not a bill. Do not pay based on an EOB alone.",
        ],
        "sensitive_information_detected": ["medical information", "account number"],
        "safety_disclaimer": (
            "DEMO MODE. For medical billing disputes, consider contacting your state's insurance "
            "commissioner or a patient advocate. This is not medical or financial advice."
        ),
    }


def _government() -> dict:
    return {
        "title": "Official Government Notice — Action May Be Required",
        "category": "Government/Mail",
        "document_type": "Government Notice",
        "summary": (
            "This appears to be an official government notice. It may require a response, "
            "payment, or action by a specific deadline. Government notices should be taken "
            "seriously and reviewed carefully. This is a DEMO response."
        ),
        "urgency": "high",
        "confidence": 0.65,
        "needs_human_review": True,
        "human_review_reason": (
            "Government notices often have legal implications and strict deadlines. "
            "Consider consulting a professional if the matter is complex or the stakes are high."
        ),
        "key_dates": [
            {"label": "Response Deadline", "date": "[DEMO — verify immediately from document]", "raw_text": ""},
            {"label": "Document Date", "date": "[DEMO]", "raw_text": ""},
        ],
        "key_amounts": [
            {"label": "Amount Owed / Fine", "amount": "[DEMO — verify from original]", "raw_text": ""},
        ],
        "important_details": [
            "Official letterhead or seal detected",
            "A reference number or case number may be present",
            "Your rights may be explained within this document",
        ],
        "possible_risks": [
            "Ignoring this notice may result in penalties, fines, or legal action",
            "Deadlines on government notices are typically firm and not easily extended",
        ],
        "recommended_next_step": (
            "Read the notice completely. Identify the sending agency, the reference number, "
            "and exactly what action is required and by when."
        ),
        "checklist": _checklist(
            ("Identify the government agency that sent this notice", "high"),
            ("Find the reference number, case number, or notice ID", "high"),
            ("Determine the required action: respond, pay, appear, or file", "high"),
            ("Note the deadline and add it to your calendar immediately", "high"),
            ("Search the agency's official website to verify the notice is legitimate", "high"),
            ("Call the agency directly if you have questions (use the number from their official website, not from this letter)", "medium"),
            ("Consult a professional (attorney, accountant, advocate) if the issue is complex", "medium"),
            ("Keep this notice and all related correspondence", "low"),
        ),
        "draft_message": {
            "purpose": "Response to government notice",
            "message": (
                "Re: [CASE / REFERENCE NUMBER]\n\n"
                "Dear [AGENCY NAME],\n\n"
                "I am writing in response to your notice dated [DATE], reference number [REF NUMBER].\n\n"
                "[Explain your situation or question here clearly and briefly.]\n\n"
                "Please confirm receipt of this correspondence and advise on any further steps required.\n\n"
                "Sincerely,\n[YOUR NAME]\n[YOUR ADDRESS]\n[YOUR PHONE / EMAIL]"
            ),
        },
        "verification_reminders": [
            "Always verify dates, amounts, names, account numbers, and contact details before taking action.",
            "Verify the sender is a legitimate government agency before paying or responding.",
            "Do not call phone numbers printed on suspicious notices — look up the agency independently.",
        ],
        "sensitive_information_detected": ["address", "account number"],
        "safety_disclaimer": (
            "Government impersonation scams are common. Always verify the sender independently "
            "before paying or providing personal information. This is a DEMO response."
        ),
    }


def _school() -> dict:
    return {
        "title": "School Form or Notice — Possible Action Required",
        "category": "School",
        "document_type": "School Communication",
        "summary": (
            "This appears to be a school-related form or notice. It may require a parent or "
            "guardian signature, a payment, or a response by a specific date. This is a DEMO response."
        ),
        "urgency": "medium",
        "confidence": 0.70,
        "needs_human_review": False,
        "human_review_reason": "",
        "key_dates": [
            {"label": "Return By Date", "date": "[DEMO — check document]", "raw_text": ""},
            {"label": "Event or Activity Date", "date": "[DEMO]", "raw_text": ""},
        ],
        "key_amounts": [
            {"label": "Fee or Payment Required", "amount": "[DEMO — verify]", "raw_text": ""},
        ],
        "important_details": [
            "May require parent or guardian signature",
            "May include a permission slip for an activity",
            "Student name and grade may be listed",
        ],
        "possible_risks": [
            "Missing the return deadline may affect the student's participation",
            "Unpaid fees may cause issues with enrollment or activities",
        ],
        "recommended_next_step": (
            "Read the form completely, check whether a signature or payment is needed, "
            "and note the deadline for returning it."
        ),
        "checklist": _checklist(
            ("Read the form or notice completely", "high"),
            ("Check whether a parent or guardian signature is required", "high"),
            ("Note the deadline for returning the form", "high"),
            ("Check if a payment or fee is required", "medium"),
            ("Sign and return the form by the stated deadline", "medium"),
            ("Keep a copy for your records", "low"),
        ),
        "draft_message": None,
        "verification_reminders": [
            "Always verify dates, amounts, names, account numbers, and contact details before taking action.",
        ],
        "sensitive_information_detected": ["child information"],
        "safety_disclaimer": "",
    }


def _medical() -> dict:
    return {
        "title": "Medical Document — Professional Review Recommended",
        "category": "Medical/Health",
        "document_type": "Medical Document",
        "summary": (
            "This appears to be a medical document. It may contain test results, a bill, "
            "discharge instructions, or a prescription. Medical documents should be reviewed "
            "carefully. This is a DEMO response — your document was not actually analyzed."
        ),
        "urgency": "medium",
        "confidence": 0.60,
        "needs_human_review": True,
        "human_review_reason": (
            "Medical documents often contain information that requires interpretation by "
            "a qualified healthcare provider. Please consult your doctor with any questions."
        ),
        "key_dates": [
            {"label": "Service or Visit Date", "date": "[DEMO]", "raw_text": ""},
            {"label": "Follow-up Date", "date": "[DEMO — check instructions]", "raw_text": ""},
        ],
        "key_amounts": [
            {"label": "Balance Due", "amount": "[DEMO — verify]", "raw_text": ""},
        ],
        "important_details": [
            "Contains medical information — handle with privacy in mind",
            "May include test results or diagnosis codes",
            "May include follow-up care instructions",
        ],
        "possible_risks": [
            "Ignoring follow-up care instructions can affect health outcomes",
            "Medical billing errors are common — always review before paying",
        ],
        "recommended_next_step": (
            "Review any follow-up instructions. If this is a bill, compare it to your "
            "insurance Explanation of Benefits (EOB) before paying."
        ),
        "checklist": _checklist(
            ("Read all follow-up or care instructions carefully", "high"),
            ("Contact your doctor's office if you have questions about results or instructions", "high"),
            ("Compare any bill to your insurance EOB before paying", "medium"),
            ("Verify that listed services match what you received", "medium"),
            ("Request an itemized bill if you need clarification on charges", "medium"),
            ("Keep this document in your personal medical records", "low"),
        ),
        "draft_message": {
            "purpose": "Medical billing inquiry",
            "message": (
                "Hello,\n\n"
                "I am contacting you regarding a medical document I received for [PATIENT NAME], dated [DATE].\n"
                "My account number is [ACCOUNT NUMBER].\n\n"
                "I have a question about [the charge / the test results / the follow-up instructions].\n\n"
                "Please advise at your earliest convenience.\n\n"
                "Thank you,\n[YOUR NAME]\n[PHONE / EMAIL]"
            ),
        },
        "verification_reminders": [
            "Always verify dates, amounts, names, account numbers, and contact details before taking action.",
            "Do not make medical decisions based on an AI analysis. Consult your healthcare provider.",
        ],
        "sensitive_information_detected": ["medical information", "account number"],
        "safety_disclaimer": (
            "DEMO MODE. Never make medical decisions based on AI analysis. "
            "Consult a qualified healthcare provider for all medical questions. This is not medical advice."
        ),
    }


def _legal() -> dict:
    return {
        "title": "Legal or Official Document — Attorney Review Recommended",
        "category": "Legal/Official",
        "document_type": "Legal Document",
        "summary": (
            "This appears to be a legal or official document. It may be a contract, court notice, "
            "demand letter, or other document with legal implications. Consulting an attorney "
            "before signing or responding is strongly recommended. This is a DEMO response."
        ),
        "urgency": "high",
        "confidence": 0.60,
        "needs_human_review": True,
        "human_review_reason": (
            "Legal documents can have significant consequences. An attorney should review this "
            "before you sign, agree, or respond, especially if money or your rights are involved."
        ),
        "key_dates": [
            {"label": "Response or Filing Deadline", "date": "[DEMO — verify immediately]", "raw_text": ""},
        ],
        "key_amounts": [
            {"label": "Claim Amount / Settlement", "amount": "[DEMO — verify]", "raw_text": ""},
        ],
        "important_details": [
            "May contain legally binding terms",
            "May require a notarized or witnessed signature",
            "Strict deadlines are common in legal documents",
        ],
        "possible_risks": [
            "Ignoring legal notices can result in default judgments against you",
            "Signing without fully understanding the terms creates binding obligations",
        ],
        "recommended_next_step": (
            "Do not sign or respond until you have read and understood the full document. "
            "Consult a licensed attorney if the stakes are significant."
        ),
        "checklist": _checklist(
            ("Read the entire document before taking any action", "high"),
            ("Identify the response or action deadline", "high"),
            ("Identify all parties involved and their roles", "high"),
            ("Consult a licensed attorney if this is a contract, court notice, or demand letter", "high"),
            ("Do not sign under pressure without fully understanding the terms", "high"),
            ("Contact legal aid services if cost is a barrier", "medium"),
            ("Keep all copies and any related correspondence", "low"),
        ),
        "draft_message": {
            "purpose": "Request for clarification or time extension",
            "message": (
                "Dear [SENDER / ATTORNEY / COURT CLERK],\n\n"
                "Re: [CASE / REFERENCE NUMBER]\n\n"
                "I am writing regarding the document dated [DATE].\n"
                "I have received this document and am currently reviewing it.\n\n"
                "I respectfully request [an extension / clarification on [SPECIFIC POINT]].\n\n"
                "Please advise on how to proceed.\n\n"
                "Sincerely,\n[YOUR NAME]\n[ADDRESS]\n[PHONE / EMAIL]"
            ),
        },
        "verification_reminders": [
            "Always verify dates, amounts, names, account numbers, and contact details before taking action.",
            "Independently verify the identity of the sender before responding.",
        ],
        "sensitive_information_detected": ["address", "account number"],
        "safety_disclaimer": (
            "DEMO MODE. Do not rely on AI for legal advice. "
            "Consult a qualified, licensed attorney for any legal document. This is not legal advice."
        ),
    }


def _work() -> dict:
    return {
        "title": "Work or HR Document",
        "category": "Work",
        "document_type": "Workplace Document",
        "summary": (
            "This appears to be a work-related document. It may be an HR notice, benefits form, "
            "policy update, or performance document. It may require a signature or decision "
            "by a specific deadline. This is a DEMO response."
        ),
        "urgency": "medium",
        "confidence": 0.65,
        "needs_human_review": False,
        "human_review_reason": "",
        "key_dates": [
            {"label": "Action Required By / Enrollment Deadline", "date": "[DEMO — verify]", "raw_text": ""},
        ],
        "key_amounts": [
            {"label": "Benefits Amount / Salary Change", "amount": "[DEMO — verify]", "raw_text": ""},
        ],
        "important_details": [
            "May require your signature or acknowledgment",
            "Benefits enrollment periods are often strict and cannot be changed until the next open enrollment",
            "Policy changes may affect your employment terms",
        ],
        "possible_risks": [
            "Missing benefits enrollment deadlines can lock you out for the year",
            "Signing without reading may waive certain rights",
        ],
        "recommended_next_step": (
            "Identify whether a signature, selection, or decision is required and note any deadlines."
        ),
        "checklist": _checklist(
            ("Read the document fully before signing or responding", "high"),
            ("Identify whether a signature or decision is required", "high"),
            ("Note any enrollment or response deadlines", "high"),
            ("Contact HR with any questions before signing", "medium"),
            ("Keep a signed copy for your own records", "low"),
        ),
        "draft_message": None,
        "verification_reminders": [
            "Always verify dates, amounts, names, account numbers, and contact details before taking action.",
            "Verify benefit details and deadlines directly with HR.",
        ],
        "sensitive_information_detected": ["none"],
        "safety_disclaimer": "",
    }


def _product() -> dict:
    return {
        "title": "Product Manual or Appliance Notice",
        "category": "Product/Appliance",
        "document_type": "Product Manual",
        "summary": (
            "This appears to be a product manual, warranty card, or appliance notice. "
            "It may contain safety warnings, setup instructions, warranty details, or error codes. "
            "This is a DEMO response."
        ),
        "urgency": "low",
        "confidence": 0.75,
        "needs_human_review": False,
        "human_review_reason": "",
        "key_dates": [
            {"label": "Warranty Expiration", "date": "[DEMO — check registration card]", "raw_text": ""},
        ],
        "key_amounts": [
            {"label": "Extended Warranty Option", "amount": "[DEMO — verify if applicable]", "raw_text": ""},
        ],
        "important_details": [
            "Model number and serial number may be listed — save these",
            "Safety warnings may be present — read them",
            "Product registration may be required to activate warranty",
        ],
        "possible_risks": [
            "Failing to register within the registration period may void the warranty",
            "Ignoring safety warnings can cause injury or property damage",
        ],
        "recommended_next_step": "Register the product online if required and note the warranty expiration date.",
        "checklist": _checklist(
            ("Register the product on the manufacturer's website if required", "high"),
            ("Note the warranty period and calculate the expiration date", "medium"),
            ("Read any safety warnings relevant to installation or use", "medium"),
            ("Write down or photograph the model number and serial number", "low"),
            ("File the manual somewhere you can find it later", "low"),
        ),
        "draft_message": None,
        "verification_reminders": [
            "Always verify dates, amounts, names, account numbers, and contact details before taking action.",
            "Verify warranty terms from the original product documentation.",
        ],
        "sensitive_information_detected": ["none"],
        "safety_disclaimer": "Always follow all safety instructions in the original product documentation.",
    }


def _home() -> dict:
    return {
        "title": "Home or Repair Document",
        "category": "Home/Repair",
        "document_type": "Home Document",
        "summary": (
            "This appears to be a home-related document such as an inspection report, contractor "
            "estimate, HOA notice, or service record. It may require action or payment by a "
            "deadline. This is a DEMO response."
        ),
        "urgency": "medium",
        "confidence": 0.65,
        "needs_human_review": False,
        "human_review_reason": "",
        "key_dates": [
            {"label": "Work Date / Compliance Deadline", "date": "[DEMO — verify]", "raw_text": ""},
        ],
        "key_amounts": [
            {"label": "Repair Estimate / HOA Fee", "amount": "[DEMO — verify]", "raw_text": ""},
        ],
        "important_details": [
            "Contractor licensing and insurance should be verified before hiring",
            "HOA documents may have compliance requirements with financial penalties",
            "Inspection reports should be prioritized by severity or safety",
        ],
        "possible_risks": [
            "Deferred repairs often worsen and become more expensive over time",
            "HOA non-compliance can result in fines or legal action",
        ],
        "recommended_next_step": (
            "Identify what specific action is required and the timeline for completing it."
        ),
        "checklist": _checklist(
            ("Identify the required action: repair, respond, pay, or comply", "high"),
            ("Note any deadline for compliance, payment, or response", "high"),
            ("Get at least two or three estimates before hiring a contractor", "medium"),
            ("Verify contractor license, bonding, and insurance before hiring", "medium"),
            ("Document all work completed with photos and receipts", "low"),
        ),
        "draft_message": None,
        "verification_reminders": [
            "Always verify dates, amounts, names, account numbers, and contact details before taking action.",
        ],
        "sensitive_information_detected": ["address"],
        "safety_disclaimer": "",
    }


def _generic() -> dict:
    return {
        "title": "Document Analysis — Demo Mode Active",
        "category": "Other",
        "document_type": "Unknown Document",
        "summary": (
            "Handle It is running in demo mode. No API key is configured, so your actual document "
            "was not analyzed. This mock response shows what a real result looks like. "
            "Add an OpenAI API key to analyze your real documents."
        ),
        "urgency": "unknown",
        "confidence": 0.50,
        "needs_human_review": True,
        "human_review_reason": (
            "Running in demo mode. Real document analysis requires an OpenAI API key. "
            "See Settings for setup instructions."
        ),
        "key_dates": [
            {"label": "Example Date Field", "date": "Not extracted in demo mode", "raw_text": ""},
        ],
        "key_amounts": [
            {"label": "Example Amount Field", "amount": "Not extracted in demo mode", "raw_text": ""},
        ],
        "important_details": [
            "This is a demo response — your document was not read",
            "Add OPENAI_API_KEY to backend/.env to enable real analysis",
            "Real analysis extracts actual dates, amounts, and action items from your document",
        ],
        "possible_risks": [
            "Demo mode does not analyze your actual document content",
        ],
        "recommended_next_step": (
            "Go to Settings to see how to add your OpenAI API key and enable real document analysis."
        ),
        "checklist": _checklist(
            ("Open the .env file in the backend folder", "high"),
            ("Add your OpenAI API key: OPENAI_API_KEY=sk-...", "high"),
            ("Restart the backend server", "high"),
            ("Upload your document again for real AI analysis", "medium"),
        ),
        "draft_message": None,
        "verification_reminders": [
            "This is a demo. No real document analysis occurred.",
        ],
        "sensitive_information_detected": ["none"],
        "safety_disclaimer": (
            "DEMO MODE: This is a sample analysis. Your document was not read or analyzed. "
            "Enable real AI mode with an OpenAI API key for actual document analysis."
        ),
    }
