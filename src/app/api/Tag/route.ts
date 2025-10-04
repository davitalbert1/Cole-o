import { NextResponse } from "next/server";
import { services } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const prisma = services.getPrisma();
    const { name } = await req.json();

    if (!name) return NextResponse.json({ status: 400 });

    const newTag = await prisma.tag.create({ data: { name } });

    return NextResponse.json({ status: 201 });
  } catch {
    return NextResponse.json({ status: 500 });
  }
}

export async function GET() {
  try {
    const prisma = services.getPrisma();
    const tags = await prisma.tag.findMany();

    return NextResponse.json(tags, { status: 200 });
  } catch {
    return NextResponse.json({ status: 500 });
  }
}
