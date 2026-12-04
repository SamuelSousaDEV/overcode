import type { Member } from "@/lib/data";

export default function Avatar({ member, size = 24 }: { member: Member; size?: number }) {
  return member.photo ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img className="avatar" src={member.photo} alt="" width={size} height={size} loading="lazy" />
  ) : (
    <span className="avatar avatar--mono" style={{ width: size, height: size, fontSize: size * 0.38 }}>
      {member.initials}
    </span>
  );
}
