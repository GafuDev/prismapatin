import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { logger } from "@repo/logger";
import { createPost, listPosts } from "../../lib/post-service";
import { getServerEnv } from "../../lib/env";
import { errorStatus, jsonError, readJson, withApiTimeout } from "../../lib/http";
import { requireSessionClaims } from "../../lib/tenant";

export async function GET(request: NextRequest) {
  try {
    getServerEnv();
    const session = await requireSessionClaims();
    logger.info("Posts list requested", logContext(request, session.tenantId));
    return NextResponse.json(await withApiTimeout(listPosts(session)));
  } catch (error) {
    logger.error("List posts request failed", error, logContext(request));
    return jsonError(error, errorStatus(error, 400));
  }
}

export async function POST(request: NextRequest) {
  try {
    getServerEnv();
    const session = await requireSessionClaims();
    const post = await withApiTimeout(createPost(await readJson(request), session));
    logger.info("Post created", { ...logContext(request, session.tenantId), postId: post.id });
    return NextResponse.json(post, { status: 201 });
  } catch (error) {
    logger.error("Create post request failed", error, logContext(request));
    return jsonError(error, errorStatus(error, 400));
  }
}

function logContext(request: NextRequest, tenantId?: string) {
  return {
    path: request.nextUrl.pathname,
    requestId: request.headers.get("x-request-id"),
    tenantId
  };
}
