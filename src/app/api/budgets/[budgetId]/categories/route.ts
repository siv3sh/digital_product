import { NextRequest, NextResponse } from "next/server";
import { requireAuth, getBudgetForUser } from "@/lib/session";
import { connectDB } from "@/lib/mongodb";
import { Category } from "@/models/Category";
import { categorySchema, firstZodError } from "@/lib/validations";
import { categoryNameTaken } from "@/lib/category-names";

type RouteParams = { params: { budgetId: string } };

export async function GET(_request: NextRequest, { params }: RouteParams) {
  const session = await requireAuth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const budget = await getBudgetForUser(params.budgetId, session.user.id);
    if (!budget) {
      return NextResponse.json({ error: "Budget not found" }, { status: 404 });
    }

    await connectDB();
    const categories = await Category.find({ budgetId: budget._id })
      .sort({ sortOrder: 1 })
      .lean();

    return NextResponse.json(
      categories.map((c) => ({
        _id: c._id.toString(),
        name: c.name,
        allocatedAmount: c.allocatedAmount,
        sortOrder: c.sortOrder,
      }))
    );
  } catch {
    return NextResponse.json(
      { error: "Could not load categories. Check your connection and try again." },
      { status: 503 }
    );
  }
}

export async function POST(request: NextRequest, { params }: RouteParams) {
  const session = await requireAuth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const budget = await getBudgetForUser(params.budgetId, session.user.id);
  if (!budget) {
    return NextResponse.json({ error: "Budget not found" }, { status: 404 });
  }

  try {
    const body = await request.json();
    const parsed = categorySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: firstZodError(parsed.error) },
        { status: 400 }
      );
    }

    await connectDB();
    if (await categoryNameTaken(budget._id, parsed.data.name)) {
      return NextResponse.json(
        { error: "A category with that name already exists." },
        { status: 409 }
      );
    }

    const maxSort = await Category.findOne({ budgetId: budget._id })
      .sort({ sortOrder: -1 })
      .lean();

    const category = await Category.create({
      budgetId: budget._id,
      name: parsed.data.name,
      allocatedAmount: parsed.data.allocatedAmount,
      sortOrder: (maxSort?.sortOrder ?? -1) + 1,
    });

    return NextResponse.json(
      {
        _id: category._id.toString(),
        name: category.name,
        allocatedAmount: category.allocatedAmount,
        sortOrder: category.sortOrder,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Could not add category." }, { status: 500 });
  }
}
