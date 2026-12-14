import aiHumanismZh from "./journal-content/01-humanism.zh.md?raw";
import aiHumanismEn from "./journal-content/01-humanism.en.md?raw";
import aiUtilityZh from "./journal-content/02-ai-as-utility.zh.md?raw";
import aiUtilityEn from "./journal-content/02-ai-as-utility.en.md?raw";
import productOrgZh from "./journal-content/03-product-organization.zh.md?raw";
import productOrgEn from "./journal-content/03-product-organization.en.md?raw";
import cocoonZh from "./journal-content/04-cocoon.zh.md?raw";
import bloodSunZh from "./journal-content/05-blood-sun.zh.md?raw";
import absurdityZh from "./journal-content/06-absurdity.zh.md?raw";
import dreamZh from "./journal-content/07-a-dream.zh.md?raw";

export interface JournalBody {
  zh: string;
  en?: string;
}

export const journalBodies: Record<string, JournalBody> = {
  "humanism-in-ai": { zh: aiHumanismZh, en: aiHumanismEn },
  "intelligence-as-utility": { zh: aiUtilityZh, en: aiUtilityEn },
  "ai-product-organization": { zh: productOrgZh, en: productOrgEn },
  cocoon: { zh: cocoonZh },
  "blood-sun": { zh: bloodSunZh },
  absurdity: { zh: absurdityZh },
  "a-dream": { zh: dreamZh },
};