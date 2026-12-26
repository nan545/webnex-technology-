import "dotenv/config";
import { dispatchWhatsAppOutbox } from "../src/server/integrations/whatsapp-outbox";
import { prisma } from "../src/server/db";

async function main() {
  const counts = await dispatchWhatsAppOutbox();
  console.log("WhatsApp outbox run complete.", counts);
}

main()
  .catch((error: unknown) => {
    console.error("WhatsApp outbox run failed.", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
