import { services } from "@/lib/prisma";
import { TagItem } from "@/lib/types";
import { NextRequest, NextResponse } from "next/server";

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const prisma = services.getPrisma();
    const { id: idParam } = await context.params;
    const itemId = Number(idParam);

    if (isNaN(itemId)) return NextResponse.json({ status: 400 });

    const existingItem = await prisma.item.findUnique({
      where: { id: itemId },
      include: { images: true },
    });

    if (!existingItem) return NextResponse.json({ status: 404 });

    await prisma.item.delete({ where: { id: itemId } });

    return NextResponse.json({ status: 200 });
  } catch {
    return NextResponse.json({ status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const prisma = services.getPrisma();
    const { id: idParam } = await context.params;
    const id = Number(idParam);
    const { name, description, date, images, tags } = await req.json();

    if (!id) return NextResponse.json({ status: 400 });

    const updatedItem = await prisma.item.update({
      where: { id },
      data: {
        name,
        description,
        date,
        images: {
          deleteMany: {},
          create:
            images?.map((img: { photo: string }) => ({ photo: img.photo })) ||
            [],
        },
        tags: {
          deleteMany: {},
          create: tags.map((tag: { id: number }) => ({
            tag: { connect: { id: tag.id } },
          })),
        },
      },
      include: { images: true, tags: { include: { tag: true } } },
    });

    return NextResponse.json(updatedItem, { status: 200 });
  } catch {
    return NextResponse.json({ status: 500 });
  }
}

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const prisma = services.getPrisma();
  const { id: idParam } = await context.params;
  const itemId = Number(idParam);

  if (isNaN(itemId)) return NextResponse.json({ status: 400 });

  try {
    const item = await prisma.item.findUnique({
      where: { id: itemId },
      include: { images: true, tags: { include: { tag: true } } },
    });

    if (!item) return NextResponse.json({ status: 404 });

    const formattedItem = {
      ...item,
      tags: item.tags.map((tagItem: TagItem) => ({
        id: tagItem.tag.id,
        name: tagItem.tag.name,
      })),
    };

    return NextResponse.json(formattedItem, { status: 200 });
  } catch {
    return NextResponse.json({ status: 500 });
  }
}
