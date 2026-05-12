import React from "react";
import { getMembers } from "../../../app/actions/member-actions";
import MembersList from "../../../components/members/MembersList";

export default async function MembersPage() {
  const members = await getMembers();

  return (
    <MembersList initialMembers={members} />
  );
}
