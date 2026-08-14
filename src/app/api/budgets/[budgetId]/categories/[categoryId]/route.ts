import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { requireAuth, getBudgetForUser } from "@/lib/session";
import { connectDB } from "@/lib/mongodb";
import { Category } from "@/models/Category";
import { Vendor } from "@/models/Vendor";
import { categoryPatchSchema, firstZodError } from "@/lib/validations";
import { categoryNameTaken } from "@/lib/category-names";

type RouteParams = { params: { budgetId: string; categoryId: string } };

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const session = await requireAuth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const budget = await getBudgetForUser(params.budgetId, session.user.id);
  if (!budget) {
    return NextResponse.json({ error: "Budget not found" }, { status: 404 });
  }

  if (!mongoose.Types.ObjectId.isValid(params.categoryId)) {
    return NextResponse.json({ error: "Category not found" }, { status: 404 });
  }

  try {
    const body = await request.json();
    const parsed = categoryPatchSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: firstZodError(parsed.error) },
        { status: 400 }
      );
    }

    await connectDB();
    const category = await Category.findOne({
      _id: params.categoryId,
      budgetId: budget._id,
    });

    if (!category) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }

    if (parsed.data.name !== undefined) {
      if (await categoryNameTaken(budget._id, parsed.data.name, params.categoryId)) {
        return NextResponse.json(
          { error: "A category with that name already exists." },
          { status: 409 }
        );
      }
      category.name = parsed.data.name;
    }
    if (parsed.data.allocatedAmount !== undefined) {
      category.allocatedAmount = parsed.data.allocatedAmount;
    }

    await category.save();

    return NextResponse.json({
      _id: category._id.toString(),
      name: category.name,
      allocatedAmount: category.allocatedAmount,
      sortOrder: category.sortOrder,
    });
  } catch {
    return NextResponse.json({ error: "Could not update category." }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  const session = await requireAuth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const budget = await getBudgetForUser(params.budgetId, session.user.id);
    if (!budget) {
      return NextResponse.json({ error: "Budget not found" }, { status: 404 });
    }

    if (!mongoose.Types.ObjectId.isValid(params.categoryId)) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }

    await connectDB();
    const remaining = await Category.countDocuments({ budgetId: budget._id });
    if (remaining <= 1) {
      return NextResponse.json(
        { error: "Keep at least one category." },
        { status: 409 }
      );
    }

    const category = await Category.findOne({
      _id: params.categoryId,
      budgetId: budget._id,
    });

    if (!category) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }

    await Promise.all([
      Vendor.deleteMany({ categoryId: category._id }),
      Category.deleteOne({ _id: category._id }),
    ]);

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Could not remove category. Check your connection and try again." },
      { status: 503 }
    );
  }
}
