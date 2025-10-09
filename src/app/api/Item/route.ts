import { NextResponse, NextRequest } from "next/server";
import { services } from "@/lib/prisma";
import { TagItem } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const prisma = services.getPrisma();
    const { name, description, date, images, tags } = await request.json();

    if (!(name || description || date || images) || images.length === 0)
      return NextResponse.json({ status: 400 });

    await prisma.item.create({
      data: {
        name,
        description,
        date,
        images: { create: images.map((photo: string) => ({ photo })) },
        tags: {
          create: tags.map((name: string) => ({
            tag: {
              connectOrCreate: {
                where: { name },
                create: { name },
              },
            },
          })),
        },
      },
    });
    return NextResponse.json({ status: 201 });
  } catch {
    return NextResponse.json({ status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const prisma = services.getPrisma();
    const { search, page, limit } = Object.fromEntries(
      request.nextUrl.searchParams.entries()
    );

    const term = search?.trim() ?? "";
    const pageNumber = parseInt(page as string) || 1;
    const pageLimit = parseInt(limit as string) || 12;
    const skip = (pageNumber - 1) * pageLimit;

    const where: any = {};

    if (typeof term === "string" && term !== "" && term !== null) {
      where.OR = [
        { name: { contains: term, mode: "insensitive" } },
        { description: { contains: term, mode: "insensitive" } },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.item.findMany({
        where,
        include: {
          images: true,
          tags: { include: { tag: true } },
        },
        skip,
        take: pageLimit,
        orderBy: { id: "asc" },
      }),
      prisma.item.count({ where }),
    ]);

    const formattedItems = items.map((item: { tags: TagItem[] }) => ({
      ...item,
      tags: item.tags.map((tagItem) => ({
        id: tagItem.tag.id,
        name: tagItem.tag.name,
      })),
    }));

    return NextResponse.json(
      {
        items: formattedItems,
        pagination: {
          total,
          page: pageNumber,
          limit: pageLimit,
          totalPages: Math.ceil(total / pageLimit),
        },
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json({ status: 500 });
  }
}
