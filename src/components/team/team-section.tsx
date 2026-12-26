import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { type PublicTeamMember } from "@/components/team/team-profile-card";
import { Team3DShowcase } from "@/components/team/team-3d-showcase";

const supportingText = "The people behind the technology. Meet the team working to engineer digital possibilities.";

export function TeamSection({
  members,
  unavailable = false,
  showAllLink = true,
}: {
  members: PublicTeamMember[];
  unavailable?: boolean;
  showAllLink?: boolean;
}) {
  return (
    <section aria-label="Meet the Team" className="border-y border-border bg-slate-50 py-16 sm:py-20">
      <Container>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            description={supportingText}
            eyebrow="Our people"
            title="Meet the Team"
          />
          {showAllLink ? (
            <Link className="inline-flex min-h-11 items-center gap-2 font-semibold text-blue-800 hover:text-navy-950" href="/team">
              Meet the full team <ArrowRight aria-hidden="true" size={17} />
            </Link>
          ) : null}
        </div>
        {unavailable && !members.length ? (
          <p className="mt-8 border border-border bg-white p-5 text-sm text-muted" role="status">
            Team profiles are temporarily unavailable. Please try again later.
          </p>
        ) : members.length ? (
          <Team3DShowcase
            members={members.slice(0, 5)}
            subtitle="NANAKAY GLOBAL TECHNOLOGIES"
            title="The Team"
          />
        ) : (
          <p className="mt-8 border border-border bg-white p-5 text-sm text-muted">
            Team profiles will appear here after they have been approved for publication.
          </p>
        )}
      </Container>
    </section>
  );
}
