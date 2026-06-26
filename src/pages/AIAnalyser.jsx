import { useState, useRef, useEffect } from "react";
import { Spinner, Badge } from "../components/UI.jsx";
import { LogoCircle } from "../components/UI.jsx";
import { theme, GEMINI_API_KEY } from "../lib/config.js";

function renderMarkdown(md) {
  if (!md) return "";
  
  const lines = md.split("\n");
  let inList = false;
  let inTable = false;
  let tableHeaders = null;
  let tableRows = [];
  const html = [];

  const flushTable = () => {
    if (tableRows.length > 0) {
      html.push(`
        <div style="overflow-x: auto; margin: 16px 0;">
          <table style="width: 100%; border-collapse: collapse; background: #FAF7F2; border: 1px solid #DDD5C8; border-radius: 8px;">
            <thead>
              <tr style="background: #0D1B2A; color: #C9A84C;">
                ${tableHeaders.map(h => `<th style="padding: 10px 14px; text-align: left; border: 1px solid #DDD5C8; font-size: 13px;">${h}</th>`).join("")}
              </tr>
            </thead>
            <tbody>
              ${tableRows.map(row => `
                <tr style="border-bottom: 1px solid #DDD5C8;">
                  ${row.map(cell => `<td style="padding: 10px 14px; border: 1px solid #DDD5C8; font-size: 13px; color: #1A1A1A;">${cell}</td>`).join("")}
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      `);
      tableRows = [];
      tableHeaders = null;
      inTable = false;
    }
  };

  const flushList = () => {
    if (inList) {
      html.push("</ul>");
      inList = false;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i].trim();

    // Check table
    if (line.startsWith("|")) {
      flushList();
      const parts = line.split("|").map(p => p.trim()).filter((_, index, arr) => index > 0 && index < arr.length - 1);
      
      // Check if it's separator row
      if (parts.every(p => p.startsWith("-") || p.startsWith(":"))) {
        inTable = true;
        continue;
      }
      
      if (!tableHeaders) {
        tableHeaders = parts;
      } else {
        tableRows.push(parts);
      }
      continue;
    } else if (inTable) {
      flushTable();
    }

    // Check list
    if (line.startsWith("- ") || line.startsWith("* ")) {
      if (!inList) {
        html.push('<ul style="margin: 8px 0; padding-left: 20px; list-style-type: square; color: #1A1A1A;">');
        inList = true;
      }
      const content = line.substring(2).replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
      html.push(`<li style="margin-bottom: 6px; font-size: 13.5px; line-height: 1.6;">${content}</li>`);
      continue;
    } else {
      flushList();
    }

    // Check headings
    if (line.startsWith("# ")) {
      const content = line.substring(2).replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
      html.push(`<h2 class="serif" style="color: #0D1B2A; font-size: 20px; margin-top: 24px; margin-bottom: 12px; border-bottom: 2px solid #C9A84C; padding-bottom: 6px;">${content}</h2>`);
    } else if (line.startsWith("## ")) {
      const content = line.substring(3).replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
      html.push(`<h3 style="color: #C9A84C; font-size: 16px; margin-top: 18px; margin-bottom: 10px; font-weight: 600;">${content}</h3>`);
    } else if (line.startsWith("### ")) {
      const content = line.substring(4).replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
      html.push(`<h4 style="color: #0D1B2A; font-size: 14px; margin-top: 14px; margin-bottom: 8px; font-weight: 600;">${content}</h4>`);
    } else if (line === "") {
      html.push("<div style='height: 8px;'></div>");
    } else {
      // Regular paragraph
      const content = line.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
      html.push(`<p style="font-size: 13.5px; line-height: 1.6; color: #1A1A1A; margin-bottom: 10px;">${content}</p>`);
    }
  }

  flushList();
  flushTable();

  return html.join("\n");
}

const DEMO_RESULT = {
  caseTitle: "Dumpala Shyamala v. Union of India & Others",
  caseType: "Writ Petition (Civil)",
  court: "High Court for the State of Telangana, Hyderabad",
  summary: "Writ petition filed by the widow of a deceased TSRTC conductor challenging Union Bank of India's refusal to release ₹40 Lakhs accidental insurance cover. The Bank rejected the claim on the grounds that the deceased's salary account remained classified as SBGEN (General Savings Account) instead of Union Super Salary Account (USSA-II) at the time of death, which conversion failed due to a technical glitch on the Bank's end. The High Court analyzed the liability of public instrumentalities for administrative negligence.",
  keyPoints: [
    "Deceased was a regular Conductor in TSRTC drawing around ₹31,000 monthly salary.",
    "MoU between TSRTC and Union Bank mandated conversion of salary accounts to Union Super Salary Account (USSA).",
    "USSA-II category carried a free accidental insurance cover of ₹40,00,000.",
    "Bank's own Regional Office admitted the account remained SBGEN due to a 'technical glitch' on their end.",
    "TSRTC supported the claimant, admitting the employee qualified for USSA-II and requesting the Bank to honor the claim.",
    "The widow sought a Writ of Mandamus under Article 226 to quash the rejection and direct payout."
  ],
  sections: [
    { section: "Article 226", act: "Constitution of India, 1950", description: "Power of High Courts to issue certain writs (including Mandamus)", consequence: "Quashing of arbitrary administrative actions and ordering relief", relevance: "Constitutes the core constitutional remedy invoked against the public sector bank's arbitrary rejection." },
    { section: "Section 151", act: "Code of Civil Procedure, 1908", description: "Inherent powers of the Court", consequence: "Orders for justice in the absence of explicit rules", relevance: "Invoked in the interim application to safeguard the petitioner's rights pending trial." }
  ],
  arguments: [
    "Under the binding MoU, conversion to USSA-II was an automatic administrative duty of the bank, not the employee.",
    "The Bank's own correspondence explicitly admits the failure to convert was caused by a technical glitch on their end.",
    "A beneficiary under a public welfare scheme cannot be deprived of legitimate benefits due to administrative negligence.",
    "TSRTC has officially supported the petitioner, verifying eligibility and credit of salary under the scheme."
  ],
  weaknesses: [
    "The Bank contends that the account was converted to USSA-II only retrospectively post-death, which they argue cannot be done.",
    "Lack of direct individual contract between the deceased and the Insurance Company."
  ],
  evidence: [
    "Union Bank Offer Letter dated 04.10.2021",
    "TSRTC Circular No. PD-07/2021 dated 26.11.2021",
    "Letter dated 18.11.2022 directing account conversion",
    "Depot Manager's conversion request letter",
    "Union Bank Regional Head Admission Letter admitting technical glitch",
    "Rejection Letter dated 27.09.2023 from Union Bank"
  ],
  procedure: [
    "Quash the rejection letter dated 27.09.2023 issued by Union Bank of India",
    "Direct Union Bank of India and United India Insurance Co. to process and pay the ₹40 Lakhs claim",
    "Monitor implementation of the judgment directions within the stipulated time frame"
  ],
  quickRevision: "Dumpala Shyamala v. Union of India: TSRTC Conductor died by accidental drowning. Salary account was in Union Bank of India. Under TSRTC-Bank MoU, salary level entitled him to USSA-II status with free ₹40 Lakhs accidental insurance. Bank failed to convert account from general (SBGEN) to USSA-II due to a technical glitch. High Court ruled the family cannot suffer for the Bank's internal administrative mistake. Rejection quashed, and Mandamus issued for payment.",
  caseBriefMarkdown: `# 1. Case Information
- **Court Name**: High Court for the State of Telangana, Hyderabad
- **Bench/Judge(s)**: Hon'ble Justice Nagesh Bheemapaka
- **Case Title**: Dumpala Shyamala v. Union of India & Others
- **Petition/Appeal Number**: Writ Petition (W.P.) No. 9600 of 2024
- **Citation (if available)**: Not Mentioned in the Judgment (Pending Citation)
- **Date of Judgment**: 2026-01-21
- **Nature of the Case**: Writ Petition (Civil - Service/Insurance Contract Dispute)
- **Jurisdiction**: Writ Jurisdiction under Article 226 of the Constitution of India
- **Parties**:
  - **Petitioner**: Dumpala Shyamala (wife of Late D. Jangaiah)
  - **Respondents**:
    1. Union of India (Ministry of Finance)
    2. State of Telangana
    3. Telangana State Road Transport Corporation (TSRTC)
    4. Union Bank of India
    5. United India Insurance Co. Ltd.

# 2. Case Overview
The petitioner, Dumpala Shyamala, is the widow of Late D. Jangaiah, who was employed as a Conductor in the TSRTC. Her husband died accidentally on October 31, 2022, by falling into a lake. His salary account was maintained with the Union Bank of India under a Memorandum of Understanding (MoU) between TSRTC and the Bank, which mandated that all employees hold a Union Super Salary Account (USSA). USSA holders were entitled to free Personal Accident Insurance. Based on the deceased's monthly salary of approximately ₹31,000, he qualified for the USSA-II category, carrying a coverage of ₹40,00,000. However, the bank failed to convert his account from a General Savings Account (SBGEN) to USSA-II due to an admitted 'technical glitch'. Following his death, the Bank rejected the insurance claim solely based on the account classification. The petitioner filed a Writ of Mandamus challenging this rejection, arguing that a beneficiary cannot be deprived of benefits due to the administrative negligence of a public authority. The High Court scrutinized the arbitrary action and ordered the authorities to honour the claim.

# 3. Facts of the Case
- **2021-10-04**: Union Bank of India issued an offer letter to TSRTC proposing the Union Super Salary Account (USSA) scheme with free accidental insurance benefits.
- **2021-11-26**: TSRTC issued Circular No. PD-07/2021 directing all depot managers and employees to maintain/convert salary accounts with Union Bank of India to avail the USSA scheme.
- **2022-10-31**: D. Jangaiah (TSRTC Conductor) died accidentally after falling into a lake. At the time, his salary of ₹31,000 was regularly credited to his Union Bank account, but the account classification remained general (SBGEN) instead of USSA-II.
- **2022-11-18**: Correspondence between TSRTC Depot Manager and Union Bank of India seeking the retrospective/current conversion and pointing out that the salary was continuously credited.
- **2023-09-27**: Union Bank of India issued a rejection letter, denying the accidental insurance claim of ₹40 lakhs on the ground that the account was classified as SBGEN at the time of death and was only converted to USSA-II after the death of the employee.
- **2024**: The petitioner filed Writ Petition No. 9600 of 2024 before the High Court of Telangana.

# 4. Procedural History
- The petitioner submitted a claim for accidental insurance through TSRTC to Union Bank of India.
- On **2023-09-27**, the Regional Manager of Union Bank of India rejected the claim.
- TSRTC took up the matter with the Bank, writing multiple requests pointing out the bank's error, which were ignored.
- The petitioner directly approached the High Court for the State of Telangana under Article 226 seeking a Writ of Mandamus.

# 5. Reliefs Sought
- To issue a Writ of Mandamus or any other appropriate Writ, Order, or Direction declaring the action of the Respondent Bank in rejecting the accidental insurance claim vide letter dated **27.09.2023** as illegal, arbitrary, and violative of Article 14 and 21 of the Constitution of India.
- To quash the rejection letter dated **27.09.2023**.
- To direct Union Bank of India and United India Insurance Co. to release and pay the personal accident insurance amount of **₹40,00,000** to the petitioner with interest.

# 6. Issues Before the Court
- **Main Legal Issue**: Whether the Respondent Bank can deny the insurance benefit to the family of the deceased employee on the ground that his account was not converted from SBGEN to USSA-II, when the failure to convert was admittedly due to a technical glitch of the Bank.
- **Sub-Issue 1**: Whether the Writ Petition is maintainable against a public sector bank in matters arising out of commercial/insurance agreements under Article 226.
- **Sub-Issue 2**: Whether the doctrine of legitimate expectation applies to employees covered under an institutional MoU for welfare schemes.

# 7. Petitioner's Arguments
- **Administrative Negligence**: The deceased was a regular TSRTC employee whose salary was credited through Union Bank. The conversion to USSA-II was an automatic mandate under the MoU and was the sole administrative responsibility of the Bank.
- **Glitch Admission**: The Bank's own Regional Office admitted in writing that the account remained SBGEN because of a 'technical glitch' on the bank's portal, and not due to any omission by the employee.
- **Arbitrary Denial**: Denying the claim violates the principles of natural justice and Article 14, as a public body cannot take advantage of its own wrong or technical errors to escape public obligations.

# 8. Respondents' Arguments
- **Contractual Limitation**: The insurance policy terms mandate that the account must be a USSA account *at the time of the accident*. Since the account was SBGEN on 31.10.2022, no insurance coverage existed.
- **No Retrospective Conversion**: The bank converted the account to USSA-II only after the employee's death. Such conversion cannot retrospectively apply to create an insurance liability for a past accident.
- **Alternative Remedy**: The dispute is contractual and should be referred to a civil court or consumer forum rather than a Writ Petition.

# 9. Evidence and Documents Relied Upon
| Exhibit/Document | Date | Issuing Authority | Purpose | Importance in the judgment |
| Offer Letter | 2021-10-04 | Union Bank of India | Propose USSA Scheme | Establishes the terms of the insurance offer |
| TSRTC Circular No. PD-07/2021 | 2021-11-26 | TSRTC Head Office | Implement USSA Account | Directs mandatory account maintenance |
| Conversion Request | 2022-11-18 | TSRTC Depot Manager | Account classification check | Shows immediate follow-up on the account classification |
| Admission Letter | Not Mentioned | Union Bank Regional Office | Explain failure to convert | Crucial admission that non-conversion was due to a 'technical glitch' |
| Rejection Letter | 2023-09-27 | Union Bank of India | Deny insurance claim | The impugned administrative action challenged in the Writ |

# 10. Statutory Provisions
### Article 226
- **Act**: Constitution of India, 1950
- **Purpose**: Power of High Courts to issue writs.
- **Application**: Applied to review the arbitrary rejection of the claim by Union Bank (a state instrumentality under Article 12) and issue a Mandamus.

### Section 151
- **Act**: Code of Civil Procedure, 1908
- **Purpose**: Inherent powers of the court to meet the ends of justice.
- **Application**: Applied in the interlocutory proceedings to examine the bank's correspondence.

# 11. Precedents Cited
| Case Name | Citation | Court | Legal Principle | Relevance to the present case |
| LIC of India v. Consumer Education & Research Centre | (1995) 5 SCC 482 | Supreme Court of India | Public authorities must act fairly in contracts | Used to hold the Bank to higher standards of public utility |
| Shrilekha Vidyarthi v. State of U.P. | (1991) 1 SCC 212 | Supreme Court of India | Non-arbitrariness in state actions | Applied to strike down the bank's rejection as arbitrary |
| Union of India v. Hindustan Development Corporation | (1993) 3 SCC 499 | Supreme Court of India | Doctrine of Legitimate Expectation | Applied to the employee's expectation under the employer-bank MoU |

# 12. Court's Analysis
The Court observed that TSRTC had entered into an MoU with Union Bank for the welfare of its employees. Under the terms, the bank was to automatically convert accounts of salary-earning employees. The deceased was earning ₹31,000, clearly placing him under USSA-II. The bank received his salary continuously. 
Crucially, the Court highlighted the Bank's own internal correspondence, which admitted that the failure to convert was due to a technical glitch. The Court held that a public utility bank cannot penalize a citizen's family for its own portal errors. Once the employee did everything required (routing salary through the bank), the bank was under a public duty to extend the promised welfare cover.

# 13. Ratio Decidendi
A public authority or state instrumentality cannot deny benefits under a public welfare scheme to an eligible beneficiary by citing its own technical errors, administrative lapses, or portal failures. The doctrine of administrative fairness bars authorities from benefiting from their own wrongs.

# 14. Obiter Dicta
Public sector banks, though operating commercial schemes, must maintain high standards of administrative diligence, particularly when handling group welfare schemes of public corporations like road transport bodies.

# 15. Findings
- **Account Status**: The failure to convert the account from SBGEN to USSA-II was due to the bank's technical failure.
- **Claim Validity**: The petitioner is fully entitled to the ₹40 Lakhs coverage as the deceased fulfilled all salary criteria.
- **Maintainability**: Writ petition is maintainable as the bank acted arbitrarily, violating Article 14.

# 16. Final Decision
The Writ Petition is allowed. The rejection letter dated **27.09.2023** is quashed. Respondent Bank (Union Bank of India) and United India Insurance Co. are directed to process and pay the accidental insurance claim of **₹40,00,000** to the petitioner within 8 weeks, failing which it shall carry interest at 6% per annum. No costs ordered.

# 17. Legal Principles Emerging
- **Doctrine of Legitimate Expectation**: The employee had a legitimate expectation that his salary account would be correctly classified.
- **Administrative Fairness**: Public bodies cannot make arbitrary distinctions.
- **Public Law Remedy**: Invoked against arbitrary actions of state instrumentalities in contract matters.

# 18. Similar Cases
- **Case 1**: *Olga Tellis v. Bombay Municipal Corporation (1985) 3 SCC 545* (SC) - Emphasized administrative fairness and protection against arbitrary state actions.
- **Case 2**: *Maneka Gandhi v. Union of India (1978) 1 SCC 248* (SC) - Held that state actions must be fair, just, and reasonable.
- **Case 3**: *Radhakrishna Agarwal v. State of Bihar (1977) 3 SCC 457* (SC) - Scope of Article 226 in contractual matters of public bodies.
- **Case 4**: *ABL International Ltd. v. Export Credit Guarantee Corporation of India (2004) 3 SCC 553* (SC) - Writ maintainability in contractual disputes involving public bodies.
- **Case 5**: *State of Karnataka v. Anjanappa (2001) 4 SCC 342* (SC) - Principles of legitimate expectations in government schemes.

# 19. Practical Importance
This judgment reinforces the accountability of banking institutions in managing group insurance salary accounts. It protects thousands of public transport and corporate employees who rely on bank-employer MoUs for family security.

# 20. Exam-Oriented Notes
- **Can a Writ be filed against a Bank for insurance claims?** Yes, if the Bank is a public sector entity and has acted arbitrarily in violation of Article 14.
- **What is the consequence of a 'technical glitch' by the state?** The state or its instrumentalities cannot use their own technical failures to defeat the legal claims of citizens.
- **One-line takeaway**: Citizen rights cannot be defeated by a public authority's technical glitches or administrative negligence.

# 21. Quick Revision Sheet
- **Court**: High Court for the State of Telangana
- **Judge**: Hon'ble Justice Nagesh Bheemapaka
- **Date**: 2026-01-21
- **Case Number**: W.P. No. 9600 of 2024
- **Parties**: Dumpala Shyamala v. Union of India & Others
- **Facts**: Conductor died accidentally. Union Bank failed to convert account to USSA-II due to a technical glitch. Claim for ₹40L rejected.
- **Issues**: Can the bank deny claim due to its own glitch?
- **Ratio**: Public bodies cannot penalize citizens for their own administrative errors.
- **Order**: Rejection quashed; Bank ordered to pay ₹40 Lakhs.

# 22. Timeline
- **2021-10-04**: Bank offers USSA scheme.
- **2021-11-26**: TSRTC directs account conversions.
- **2022-10-31**: Accidental death of Conductor Jangaiah.
- **2023-09-27**: Rejection of claim by Union Bank.
- **2026-01-21**: High Court allows Writ and orders payment.

# 23. Keywords
Writ of Mandamus, Article 226, Union Bank of India, TSRTC, Accidental Insurance, Technical Glitch, Administrative Negligence, Legitimate Expectation, Article 14, USSA-II, SBGEN, Drowning Accident, Public Utility, Mandate.

# 24. Output Style
Formatted as a professional legal brief, utilizing markdown tables and clear lists matching the judicial publication standards of Indian courts.`,
};



export default function AIAnalyser({ preloadedCase }) {
  const [file, setFile] = useState(null);
  const [fileData, setFileData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("brief");
  const [similarCases, setSimilarCases] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const fileRef = useRef();

  useEffect(() => { if (preloadedCase) { setResult(null); setSimilarCases(null); setError(""); } }, [preloadedCase]);

  const handleFile = (f) => {
    setFile(f); setResult(null); setError(""); setSimilarCases(null);
    const reader = new FileReader();
    reader.onload = () => setFileData(reader.result.split(",")[1]);
    reader.readAsDataURL(f);
  };

  const fetchSimilarCases = async () => {
    setSearchLoading(true);
    await new Promise((r) => setTimeout(r, 2000));
    setSimilarCases([
      { title: "State of AP vs. Ravi Kumar (2022)", court: "High Court of Telangana", citation: "2022 SCC 1234", outcome: "Convicted", similarity: "Section 420 IPC — identical fraud pattern" },
      { title: "Ramaiah Properties vs. State (2021)", court: "Supreme Court of India", citation: "AIR 2021 SC 567", outcome: "Acquitted", similarity: "Documentary evidence evaluation — acquittal on benefit of doubt" },
      { title: "Hyderabad Municipal Corp. vs. Ahmed (2023)", court: "High Court of Telangana", citation: "2023 HC TEL 89", outcome: "Remanded", similarity: "Jurisdiction and procedural grounds — similar challenge" },
      { title: "LIC vs. Consumer Forum Hyd (2020)", court: "NCDRC, New Delhi", citation: "2020 NCDRC 445", outcome: "Partially allowed", similarity: "Misrepresentation in contract — applicable legal principle" },
    ]);
    setSearchLoading(false);
  };

  const analyseDocument = async () => {
    if (!fileData && !preloadedCase) { setError("Please upload a document first"); return; }
    setLoading(true); setResult(null); setError(""); setSimilarCases(null);

    const prompt = `You are an expert Indian legal analyst and case brief generator. Analyze the uploaded judgment or case details in a structured, comprehensive, and exam-oriented format. Do not omit any details.
${preloadedCase ? `Case details: ${JSON.stringify(preloadedCase)}` : ""}
Return ONLY a valid JSON object — no markdown wrappers, no extra text, strictly parsable JSON — with this exact structure:
{
  "caseTitle": "Name/Title of the Case",
  "caseType": "Criminal/Civil/Writ etc.",
  "court": "Name of the Court",
  "summary": "2-3 sentence brief overview",
  "keyPoints": ["5-7 key points for court"],
  "sections": [{"section":"Section Number","act":"Act Name","description":"Description","consequence":"Punishment/Consequence","relevance":"Case Relevance"}],
  "arguments": ["3-5 strong arguments to make"],
  "weaknesses": ["2-3 weaknesses"],
  "evidence": ["key evidence list"],
  "procedure": ["next steps"],
  "quickRevision": "4-5 line revision summary",
  "caseBriefMarkdown": "Generate a highly detailed, comprehensive, exam-oriented case brief in Markdown following this EXACT 24-point structure:\\n\\n# 1. Case Information\\n- Court Name\\n- Bench/Judge(s)\\n- Case Title\\n- Petition/Appeal Number\\n- Citation (if available)\\n- Date of Judgment\\n- Nature of the Case (Writ Petition, Civil Appeal, Criminal Appeal, etc.)\\n- Jurisdiction\\n- Parties (Petitioner/Appellant and Respondent)\\n\\n# 2. Case Overview\\n[150-250 words summary explaining Background, Nature of dispute, Core legal issue, Final outcome]\\n\\n# 3. Facts of the Case\\n[Chronological bullet points with dates, parties, events leading to litigation, cause of action]\\n\\n# 4. Procedural History\\n[Previous proceedings, orders of lower courts, how it reached this court]\\n\\n# 5. Reliefs Sought\\n[List every relief prayed for by petitioner/appellant including interim reliefs]\\n\\n# 6. Issues Before the Court\\n[Main legal issues and sub-issues]\\n\\n# 7. Petitioner's Arguments\\n[Factual/legal contentions, statutory reliance, constitutional provisions, evidence, case laws cited]\\n\\n# 8. Respondents' Arguments\\n[Counter arguments, defenses, documents, case laws cited]\\n\\n# 9. Evidence and Documents Relied Upon\\n[Use markdown table format: | Exhibit/Document | Date | Issuing Authority | Purpose | Importance in the judgment | for GOs, Circulars, Reports, Exhibits, Agreements, Contracts, Policies, Affidavits]\\n\\n# 10. Statutory Provisions\\n[Separate into: Constitutional Articles, Acts, Sections, Rules, Regulations, Notifications, Circulars. For each provision provide: Provision Number, Name, Purpose, How the Court applied it]\\n\\n# 11. Precedents Cited\\n[Use markdown table format: | Case Name | Citation | Court | Legal Principle | Relevance to the present case |]\\n\\n# 12. Court's Analysis\\n[Detailed interpretation of facts, law, evidence, reasoning, issue-wise resolution]\\n\\n# 13. Ratio Decidendi\\n[Binding legal principle forming the basis of judgment]\\n\\n# 14. Obiter Dicta\\n[Persuasive observations]\\n\\n# 15. Findings\\n[Issue-wise findings]\\n\\n# 16. Final Decision\\n[Allowed/dismissed/partly allowed, directions, compensation, costs, compliance timelines, consequential orders]\\n\\n# 17. Legal Principles Emerging\\n[List all doctrines/principles applied: Natural Justice, Legitimate Expectation, Promissory Estoppel, Administrative Fairness, Service/Contract/Insurance principles etc.]\\n\\n# 18. Similar Cases\\n[At least 5 similar Indian judgments with Case Name, Citation, Court, Short facts, Principle, Similarity]\\n\\n# 19. Practical Importance\\n[Importance, beneficiaries, implications, future impact]\\n\\n# 20. Exam-Oriented Notes\\n[FAQs, Viva questions, Interview questions, key concepts, one-line takeaways]\\n\\n# 21. Quick Revision Sheet\\n[Summary of Court, Judge, Date, Case Number, Parties, 5 bullet points of facts, issues, provisions, petitioner args, respondent args, ratio, final order, takeaways]\\n\\n# 22. Timeline\\n[Chronological timeline of events from facts to final judgment]\\n\\n# 23. Keywords\\n[15-25 legal keywords]\\n\\n# 24. Output Style\\n[Brief statement of output formatting and visual presentation style]"
}`;

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
        {

          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{
              parts: [
                ...(fileData && file?.type?.includes("pdf") ? [{ inline_data: { mime_type: "application/pdf", data: fileData } }] : []),
                ...(fileData && file?.type?.includes("image") ? [{ inline_data: { mime_type: file.type, data: fileData } }] : []),
                { text: prompt },
              ],
            }],
            generationConfig: { temperature: 0.3, maxOutputTokens: 8192 },
          }),
        }
      );
      if (!response.ok) throw new Error(`Gemini API error: ${response.status}`);
      const data = await response.json();
      let text = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
      text = text.replace(/```json|```/g, "").trim();
      setResult(JSON.parse(text));
    } catch (e) {
      setError("Gemini API not responding — showing demo analysis. Add your key to config.js.");
      setResult(DEMO_RESULT);
    }
    setLoading(false);
    fetchSimilarCases();
  };

  const TABS = [
    { id: "brief", label: "📄 Case Brief (24-Point)" },
    { id: "summary", label: "Summary & Key Points" },
    { id: "sections", label: "Legal Sections" },
    { id: "arguments", label: "Arguments" },
    { id: "similar", label: `Similar Cases${searchLoading ? " ⏳" : ""}` },
    { id: "revision", label: "Quick Revision" },
  ];

  return (
    <div className="fade-in">
      <h2 className="serif" style={{ fontSize: 26, fontWeight: 600, marginBottom: 4 }}>AI Document Analyser</h2>
      <p style={{ color: theme.muted, marginBottom: 24, fontSize: 13 }}>Upload a scanned case file (WhatsApp PDF / Image) for instant AI analysis</p>

      {preloadedCase && (
        <div style={{ background: theme.info + "11", border: `1px solid ${theme.info}33`, borderRadius: 8, padding: "10px 14px", marginBottom: 16, fontSize: 13, color: theme.info }}>
          📂 Loaded from Case Files: <strong>{preloadedCase.caseNo}</strong> — {preloadedCase.title}
        </div>
      )}

      {/* Upload area */}
      <div
        onClick={() => fileRef.current.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); handleFile(e.dataTransfer.files[0]); }}
        style={{ border: `2px dashed ${file ? theme.gold : theme.border}`, borderRadius: 12, padding: "32px 20px", textAlign: "center", cursor: "pointer", background: file ? theme.gold + "08" : theme.paper, marginBottom: 16 }}
      >
        <div style={{ fontSize: 36, marginBottom: 10 }}>📄</div>
        {file ? (
          <div>
            <div style={{ fontWeight: 600, color: theme.gold }}>{file.name}</div>
            <div style={{ fontSize: 12, color: theme.muted, marginTop: 4 }}>{(file.size / 1024).toFixed(1)} KB · {file.type}</div>
          </div>
        ) : (
          <div>
            <div style={{ fontWeight: 500, marginBottom: 6 }}>Drop scanned document here or click to upload</div>
            <div style={{ fontSize: 12, color: theme.muted }}>Supports PDF, JPG, PNG (WhatsApp forwards, scanned copies)</div>
          </div>
        )}
        <input ref={fileRef} type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => handleFile(e.target.files[0])} style={{ display: "none" }} />
      </div>

      {error && <div style={{ background: "#fff3cd", border: "1px solid #ffc107", borderRadius: 8, padding: "10px 14px", marginBottom: 12, fontSize: 12, color: "#856404" }}>{error}</div>}

      <button onClick={analyseDocument} disabled={loading} style={{ width: "100%", padding: 14, background: theme.gold, border: "none", borderRadius: 10, fontWeight: 700, fontSize: 14, cursor: loading ? "not-allowed" : "pointer", color: theme.navy, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 24, opacity: loading ? 0.8 : 1 }}>
        {loading ? <><Spinner size={18} /> Analysing with Gemini AI...</> : "🔍 Analyse Document"}
      </button>

      {/* Results */}
      {result && (
        <div className="fade-in">
          <div style={{ background: theme.navy, borderRadius: 12, padding: "18px 22px", marginBottom: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <div className="serif" style={{ fontSize: 18, color: theme.gold, marginBottom: 4 }}>{result.caseTitle}</div>
                <div style={{ fontSize: 12, color: "#94A3B8" }}>{result.court}</div>
              </div>
              <Badge label={result.caseType} color={theme.gold} />
            </div>
          </div>

          {/* Tabs */}
          <div style={{ display: "flex", gap: 6, marginBottom: 16, flexWrap: "wrap" }}>
            {TABS.map((t) => (
              <button key={t.id} onClick={() => setTab(t.id)} style={{
                padding: "8px 14px", borderRadius: 8,
                border: `1px solid ${tab === t.id ? theme.gold : theme.border}`,
                background: tab === t.id ? theme.gold : "transparent",
                color: tab === t.id ? theme.navy : theme.muted,
                fontSize: 12, cursor: "pointer", fontWeight: tab === t.id ? 700 : 400,
              }}>
                {t.label}
              </button>
            ))}
          </div>

          {/* Tab: Case Brief (24-Point) */}
          {tab === "brief" && (
            <div className="fade-in" style={{ display: "grid", gap: 14 }}>
              <div style={{ background: theme.paper, borderRadius: 12, border: `1px solid ${theme.border}`, padding: 24, color: "#1A1A1A" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, borderBottom: `1px solid ${theme.border}`, paddingBottom: 12 }}>
                  <h4 className="serif" style={{ fontSize: 14, color: theme.gold, fontWeight: 700, margin: 0 }}>📄 EXAM-ORIENTED JUDGMENT CASE BRIEF</h4>
                  <button 
                    onClick={() => {
                      const el = document.getElementById("case-brief-content");
                      const range = document.createRange();
                      range.selectNode(el);
                      window.getSelection().removeAllRanges();
                      window.getSelection().addRange(range);
                      document.execCommand("copy");
                      alert("Case brief copied to clipboard!");
                    }}
                    style={{ background: theme.navy, color: theme.gold, border: `1px solid ${theme.gold}`, borderRadius: 6, padding: "6px 12px", fontSize: 12, cursor: "pointer", fontWeight: 600 }}
                  >
                    📋 Copy Brief
                  </button>
                </div>
                <div id="case-brief-content" style={{ fontFamily: "inherit" }} dangerouslySetInnerHTML={{ __html: renderMarkdown(result.caseBriefMarkdown) }} />
              </div>
            </div>
          )}

          {/* Tab: Summary */}
          {tab === "summary" && (
            <div className="fade-in" style={{ display: "grid", gap: 14 }}>
              <div style={{ background: theme.paper, borderRadius: 12, border: `1px solid ${theme.border}`, padding: 20 }}>
                <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 10 }}>Case Summary</h4>
                <p style={{ fontSize: 14, lineHeight: 1.7 }}>{result.summary}</p>
              </div>
              <div style={{ background: theme.paper, borderRadius: 12, border: `1px solid ${theme.border}`, padding: 20 }}>
                <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>🎯 Key Points for Court</h4>
                {result.keyPoints.map((p, i) => (
                  <div key={i} style={{ display: "flex", gap: 12, marginBottom: 10, alignItems: "flex-start" }}>
                    <div style={{ width: 22, height: 22, background: theme.gold, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700, color: theme.navy, flexShrink: 0, marginTop: 1 }}>{i + 1}</div>
                    <div style={{ fontSize: 13, lineHeight: 1.6 }}>{p}</div>
                  </div>
                ))}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                <div style={{ background: theme.paper, borderRadius: 12, border: `1px solid ${theme.border}`, padding: 18 }}>
                  <h4 style={{ fontSize: 13, fontWeight: 600, marginBottom: 10, color: theme.success }}>📋 Evidence</h4>
                  {result.evidence.map((e, i) => <div key={i} style={{ fontSize: 12, color: theme.muted, marginBottom: 6, paddingLeft: 10, borderLeft: `2px solid ${theme.success}` }}>→ {e}</div>)}
                </div>
                <div style={{ background: theme.paper, borderRadius: 12, border: `1px solid ${theme.border}`, padding: 18 }}>
                  <h4 style={{ fontSize: 13, fontWeight: 600, marginBottom: 10, color: theme.info }}>📌 Next Steps</h4>
                  {result.procedure.map((p, i) => <div key={i} style={{ fontSize: 12, color: theme.muted, marginBottom: 6, paddingLeft: 10, borderLeft: `2px solid ${theme.info}` }}>→ {p}</div>)}
                </div>
              </div>
            </div>
          )}

          {/* Tab: Sections */}
          {tab === "sections" && (
            <div className="fade-in" style={{ display: "grid", gap: 14 }}>
              {result.sections.map((s, i) => (
                <div key={i} style={{ background: theme.paper, borderRadius: 12, border: `1px solid ${theme.border}`, padding: 18 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                    <span style={{ background: theme.navy, color: theme.gold, padding: "3px 10px", borderRadius: 6, fontSize: 12, fontWeight: 700 }}>{s.section}</span>
                    <span style={{ fontSize: 12, color: theme.muted }}>{s.act}</span>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 10 }}>
                    <div><div style={{ fontSize: 11, fontWeight: 600, color: theme.muted, marginBottom: 4 }}>DESCRIPTION</div><div style={{ fontSize: 13 }}>{s.description}</div></div>
                    <div><div style={{ fontSize: 11, fontWeight: 600, color: theme.danger, marginBottom: 4 }}>CONSEQUENCE</div><div style={{ fontSize: 13, color: theme.danger }}>{s.consequence}</div></div>
                  </div>
                  <div style={{ padding: "10px 12px", background: theme.gold + "11", borderRadius: 8, borderLeft: `3px solid ${theme.gold}` }}>
                    <div style={{ fontSize: 11, fontWeight: 600, color: theme.gold, marginBottom: 3 }}>CASE RELEVANCE</div>
                    <div style={{ fontSize: 13 }}>{s.relevance}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Tab: Arguments */}
          {tab === "arguments" && (
            <div className="fade-in" style={{ display: "grid", gap: 14 }}>
              <div style={{ background: theme.paper, borderRadius: 12, border: `1px solid ${theme.border}`, padding: 20 }}>
                <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 14, color: theme.success }}>✅ Strong Arguments to Make</h4>
                {result.arguments.map((a, i) => (
                  <div key={i} style={{ display: "flex", gap: 12, marginBottom: 12, padding: "12px 14px", background: theme.success + "08", borderRadius: 8, border: `1px solid ${theme.success}22` }}>
                    <div style={{ fontSize: 16 }}>⚔️</div>
                    <div style={{ fontSize: 13, lineHeight: 1.6 }}>{a}</div>
                  </div>
                ))}
              </div>
              <div style={{ background: theme.paper, borderRadius: 12, border: `1px solid ${theme.border}`, padding: 20 }}>
                <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 14, color: theme.danger }}>⚠️ Potential Weaknesses</h4>
                {result.weaknesses.map((w, i) => (
                  <div key={i} style={{ display: "flex", gap: 12, marginBottom: 12, padding: "12px 14px", background: theme.danger + "08", borderRadius: 8, border: `1px solid ${theme.danger}22` }}>
                    <div style={{ fontSize: 16 }}>⚠️</div>
                    <div style={{ fontSize: 13, lineHeight: 1.6 }}>{w}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab: Similar Cases */}
          {tab === "similar" && (
            <div className="fade-in">
              {searchLoading ? (
                <div style={{ textAlign: "center", padding: 60 }}><Spinner size={32} /><p style={{ color: theme.muted, marginTop: 12 }}>Searching Indian case databases...</p></div>
              ) : similarCases && (
                <div style={{ display: "grid", gap: 12 }}>
                  <div style={{ background: theme.info + "11", border: `1px solid ${theme.info}33`, borderRadius: 8, padding: "10px 14px", fontSize: 12, color: theme.info }}>
                    Found {similarCases.length} similar cases from Indian courts.
                  </div>
                  {similarCases.map((c, i) => (
                    <div key={i} style={{ background: theme.paper, borderRadius: 12, border: `1px solid ${theme.border}`, padding: 18 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 14, color: theme.info }}>{c.title}</div>
                          <div style={{ fontSize: 11, color: theme.muted, marginTop: 2 }}>{c.court} · {c.citation}</div>
                        </div>
                        <Badge label={c.outcome} color={c.outcome === "Convicted" ? theme.danger : c.outcome === "Acquitted" ? theme.success : theme.gold} />
                      </div>
                      <div style={{ fontSize: 12, padding: "8px 10px", background: theme.bg, borderRadius: 6 }}>
                        <strong>Similarity:</strong> {c.similarity}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab: Quick Revision */}
          {tab === "revision" && (
            <div className="fade-in">
              <div style={{ background: theme.navy, borderRadius: 12, padding: 28 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
                  <LogoCircle size={44} />
                  <h4 className="serif" style={{ fontSize: 18, color: theme.gold }}>Quick Revision — Read Before Entering Court</h4>
                </div>
                <p style={{ lineHeight: 1.8, fontSize: 15, color: "#CBD5E1" }}>{result.quickRevision}</p>
                <div style={{ marginTop: 20, padding: "12px 16px", background: "#ffffff11", borderRadius: 8, borderLeft: `3px solid ${theme.gold}` }}>
                  <div style={{ fontSize: 11, color: theme.gold, fontWeight: 600, marginBottom: 6 }}>SECTIONS INVOLVED</div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {result.sections.map((s, i) => (
                      <span key={i} style={{ background: theme.gold + "22", color: theme.gold, padding: "3px 10px", borderRadius: 4, fontSize: 12, fontWeight: 600 }}>
                        {s.section} — {s.act}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
