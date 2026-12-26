"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowRight, BriefcaseBusiness, Code2, Link as LinkIcon } from "lucide-react";
import { ProfilePhoto } from "@/components/team/profile-photo";
import type { PublicTeamMember } from "@/components/team/team-profile-card";

export function Team3DShowcase({
  members,
  title = "The Team",
  subtitle = "NANAKAY GLOBAL TECHNOLOGIES",
}: {
  members: PublicTeamMember[];
  title?: string;
  subtitle?: string;
}) {
  if (!members.length) return null;

  return (
    <section className="team-showcase" aria-label={title}>
      <div className="team-showcase__heading">
        <p>{subtitle}</p>
        <h2>{title}</h2>
      </div>
      <div className="team-showcase__stage">
        {members.map((member, index) => (
          <article
            className="team-showcase__card"
            key={member.slug}
            style={{ "--team-index": index } as CSSProperties}
          >
            <Link
              aria-label={`View ${member.name}'s profile`}
              className="team-showcase__portrait"
              href={`/team/${member.slug}`}
            >
              <ProfilePhoto
                alt={member.profileImageAlt || `Portrait of ${member.name}`}
                sizes="(max-width: 640px) 70vw, (max-width: 1024px) 28vw, 18vw"
                src={member.profileImageUrl}
              />
              <span className="team-showcase__glow" aria-hidden="true" />
            </Link>
            <div className="team-showcase__identity">
              <p>{member.title}</p>
              <h3>
                <Link href={`/team/${member.slug}`}>{member.name}</Link>
              </h3>
              {member.department ? <span>{member.department}</span> : null}
              <TeamShowcaseLinks member={member} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function TeamShowcaseLinks({ member }: { member: PublicTeamMember }) {
  const links = [
    ...(member.linkedinUrl ? [{ href: member.linkedinUrl, label: "LinkedIn", icon: BriefcaseBusiness }] : []),
    ...(member.githubUrl ? [{ href: member.githubUrl, label: "GitHub", icon: Code2 }] : []),
    ...(member.portfolioUrl ? [{ href: member.portfolioUrl, label: "Portfolio", icon: LinkIcon }] : []),
    ...member.otherSocialLinks.map((item) => ({ href: item.url, label: item.label, icon: LinkIcon })),
  ].slice(0, 3);

  if (!links.length) {
    return (
      <Link className="team-showcase__profile-link" href={`/team/${member.slug}`}>
        View profile <ArrowRight aria-hidden="true" size={14} />
      </Link>
    );
  }

  return (
    <div className="team-showcase__links">
      {links.map(({ href, label, icon: Icon }) => (
        <a
          aria-label={`${member.name} on ${label}`}
          href={href}
          key={`${label}-${href}`}
          rel="noopener noreferrer"
          target="_blank"
        >
          <Icon aria-hidden="true" size={15} />
          <span>{label}</span>
        </a>
      ))}
    </div>
  );
}
