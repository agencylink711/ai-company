import { useTranslations } from "next-intl";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const FAQ_COUNT = 5;

export function Faq() {
  const t = useTranslations("landing.faq");

  return (
    <section id="faq" className="lp-section" aria-labelledby="faq-h2">
      <div className="lp-wrap">
        <div className="lp-section-head">
          <h2 id="faq-h2">{t("title")}</h2>
        </div>
        <Accordion type="single" collapsible defaultValue="faq-1" className="lp-faq-list">
          {Array.from({ length: FAQ_COUNT }, (_, i) => i + 1).map((i) => (
            <AccordionItem key={i} value={`faq-${i}`} className="lp-faq-item">
              <AccordionTrigger className="lp-faq-q hover:no-underline text-[17px] font-medium">
                {t(`q${i}`)}
              </AccordionTrigger>
              <AccordionContent>
                <p className="lp-faq-a-inner">{t(`a${i}`)}</p>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
