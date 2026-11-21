/**
 * external-links-actions.ts — Re-export canonical Server Actions para enlaces externos.
 */
"use server";

import * as linkActions from "./link-actions";
import type { LinkInput, AudienceInput, LinkCategory } from "./link-actions";

export type { LinkInput, AudienceInput, LinkCategory };

export async function getTenantLinksAction() {
  return linkActions.getTenantLinksAction();
}

export async function createLinkAction(data: LinkInput) {
  return linkActions.createLinkAction(data);
}

export async function updateLinkAction(id: string, data: Partial<LinkInput>) {
  return linkActions.updateLinkAction(id, data);
}

export async function toggleLinkAction(id: string) {
  return linkActions.toggleLinkAction(id);
}

export async function deleteLinkAction(id: string) {
  return linkActions.deleteLinkAction(id);
}

export async function updateLinkAudienceAction(linkId: string, audience: AudienceInput) {
  return linkActions.updateLinkAudienceAction(linkId, audience);
}

export async function markAttendanceAction(
  linkId: string,
  memberId: string,
  status: "PRESENT" | "ABSENT" | "JUSTIFIED"
) {
  return linkActions.markAttendanceAction(linkId, memberId, status);
}

export async function markAttendanceBatchAction(
  linkId: string,
  records: Array<{ memberId: string; status: "PRESENT" | "ABSENT" | "JUSTIFIED" }>
) {
  return linkActions.markAttendanceBatchAction(linkId, records);
}

export async function selfCheckInAction(linkId: string) {
  return linkActions.selfCheckInAction(linkId);
}

export async function getAttendanceForLinkAction(linkId: string) {
  return linkActions.getAttendanceForLinkAction(linkId);
}

export async function getMemberAttendancePercentageAction(memberId: string) {
  return linkActions.getMemberAttendancePercentageAction(memberId);
}

export async function getClubAttendancePercentageAction() {
  return linkActions.getClubAttendancePercentageAction();
}
