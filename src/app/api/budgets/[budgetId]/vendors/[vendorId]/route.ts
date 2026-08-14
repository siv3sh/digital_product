import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { requireAuth, getBudgetForUser } from "@/lib/session";
import { connectDB } from "@/lib/mongodb";
import { Category } from "@/models/Category";
import { Vendor } from "@/models/Vendor";
import { vendorPatchSchema, firstZodError } from "@/lib/validations";
import { computeVendorStatus, parseCalendarDate, serializeVendor } from "@/lib/format";

type RouteParams = { params: { budgetId: string; vendorId: string } };

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const session = await requireAuth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const budget = await getBudgetForUser(params.budgetId, session.user.id);
  if (!budget) {
    return NextResponse.json({ error: "Budget not found" }, { status: 404 });
  }

  if (!mongoose.Types.ObjectId.isValid(params.vendorId)) {
    return NextResponse.json({ error: "Vendor not found" }, { status: 404 });
  }

  try {
    const body = await request.json();
    const parsed = vendorPatchSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: firstZodError(parsed.error) },
        { status: 400 }
      );
    }

    await connectDB();
    const vendor = await Vendor.findOne({
      _id: params.vendorId,
      budgetId: budget._id,
    });

    if (!vendor) {
      return NextResponse.json({ error: "Vendor not found" }, { status: 404 });
    }

    if (parsed.data.categoryId) {
      const category = await Category.findOne({
        _id: parsed.data.categoryId,
        budgetId: budget._id,
      });
      if (!category) {
        return NextResponse.json({ error: "Category not found" }, { status: 404 });
      }
      vendor.categoryId = new mongoose.Types.ObjectId(parsed.data.categoryId);
    }

    if (parsed.data.name !== undefined) vendor.name = parsed.data.name;
    if (parsed.data.quotedAmount !== undefined) vendor.quotedAmount = parsed.data.quotedAmount;
    if (parsed.data.depositPaid !== undefined) vendor.depositPaid = parsed.data.depositPaid;
    if (parsed.data.dueDate !== undefined) {
      vendor.dueDate = parseCalendarDate(parsed.data.dueDate);
    }
    if (parsed.data.status !== undefined) vendor.status = parsed.data.status;
    if (parsed.data.contactName !== undefined) vendor.contactName = parsed.data.contactName;
    if (parsed.data.contactPhone !== undefined) vendor.contactPhone = parsed.data.contactPhone;
    if (parsed.data.contactEmail !== undefined) vendor.contactEmail = parsed.data.contactEmail;
    if (parsed.data.notes !== undefined) vendor.notes = parsed.data.notes;

    if (vendor.depositPaid > vendor.quotedAmount) {
      return NextResponse.json(
        { error: "Deposit cannot be more than the quoted amount" },
        { status: 400 }
      );
    }

    vendor.balanceDue = Math.max(0, vendor.quotedAmount - vendor.depositPaid);

    vendor.status = computeVendorStatus(vendor.status, vendor.dueDate, vendor.balanceDue);
    await vendor.save();

    return NextResponse.json(serializeVendor(vendor));
  } catch {
    return NextResponse.json({ error: "Could not update vendor." }, { status: 500 });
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

    if (!mongoose.Types.ObjectId.isValid(params.vendorId)) {
      return NextResponse.json({ error: "Vendor not found" }, { status: 404 });
    }

    await connectDB();
    const result = await Vendor.deleteOne({
      _id: params.vendorId,
      budgetId: budget._id,
    });

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Vendor not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Could not remove vendor. Check your connection and try again." },
      { status: 503 }
    );
  }
}
