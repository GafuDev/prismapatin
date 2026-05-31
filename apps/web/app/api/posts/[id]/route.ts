import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { logger } from "@repo/logger";
import { deletePost, getPost, updatePost } from "../../../lib/post-service";
import { getServerEnv } from "../../../lib/env";
import { errorStatus, jsonError, readJson, withApiTimeout } from "../../../lib/http";
import { requireSessionClaims } from "../../../lib/tenant";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    getServerEnv();
    const session = await requireSessionClaims();
    const post = await withApiTimeout(getPost((await context.params).id, session));
    logger.info("Post detail requested", logContext(request, session.tenantId));
    if (!post) return jsonError(new Error("Post not found"), 404);
    return NextResponse.json(post);
  } catch (error) {
    logger.error("Get post request failed", error, logContext(request));
    return jsonError(error, errorStatus(error, 400));
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    getServerEnv();
    const session = await requireSessionClaims();
    const post = await withApiTimeout(
      updatePost((await context.params).id, session, await readJson(request))
    );
    logger.info("Post updated", logContext(request, session.tenantId));
    if (!post) return jsonError(new Error("Post not found"), 404);
    return NextResponse.json(post);
  } catch (error) {
    logger.error("Update post request failed", error, logContext(request));
    return jsonError(error, errorStatus(error, 400));
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    return await PATCH(request, context);
  } catch (error) {
    logger.error("Put post request failed", error, logContext(request));
    return jsonError(error, errorStatus(error, 400));
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    getServerEnv();
    const session = await requireSessionClaims();
    const result = await withApiTimeout(deletePost((await context.params).id, session));
    if (result.count < 1) return jsonError(new Error("Post not found"), 404);
    logger.info("Post deleted", logContext(request, session.tenantId));
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    logger.error("Delete post request failed", error, logContext(request));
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
