import LegalDocument from "../components/LegalDocument.jsx";
import SitePage from "../components/SitePage.jsx";
import { privacyPolicy } from "../content/legalContent.js";

export default function PrivacyPolicyPage() {
  return (
    <SitePage title="Privacy Policy">
      <LegalDocument {...privacyPolicy} />
    </SitePage>
  );
}