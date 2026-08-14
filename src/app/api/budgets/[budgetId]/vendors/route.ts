import { NextRequest, NextResponse } from "next/server";
import { requireAuth, getBudgetForUser } from "@/lib/session";
import { connectDB } from "@/lib/mongodb";
import { Category } from "@/models/Category";
import { Vendor } from "@/models/Vendor";
import { vendorSchema, firstZodError } from "@/lib/validations";
import { computeVendorStatus, parseCalendarDate, serializeVendor } from "@/lib/format";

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
    const vendors = await Vendor.find({ budgetId: budget._id }).lean();
    return NextResponse.json(vendors.map((v) => serializeVendor(v)));
  } catch {
    return NextResponse.json(
      { error: "Could not load vendors. Check your connection and try again." },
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
    const parsed = vendorSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: firstZodError(parsed.error) },
        { status: 400 }
      );
    }

    await connectDB();

    const category = await Category.findOne({
      _id: parsed.data.categoryId,
      budgetId: budget._id,
    });

    if (!category) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }

    const dueDate = parseCalendarDate(parsed.data.dueDate);
    const balanceDue = Math.max(0, parsed.data.quotedAmount - parsed.data.depositPaid);

    const status = computeVendorStatus(parsed.data.status, dueDate, balanceDue);

    const vendor = await Vendor.create({
      budgetId: budget._id,
      categoryId: parsed.data.categoryId,
      name: parsed.data.name,
      quotedAmount: parsed.data.quotedAmount,
      depositPaid: parsed.data.depositPaid,
      balanceDue,
      dueDate,
      status,
      contactName: parsed.data.contactName || undefined,
      contactPhone: parsed.data.contactPhone || undefined,
      contactEmail: parsed.data.contactEmail || undefined,
      notes: parsed.data.notes || undefined,
    });

    return NextResponse.json(serializeVendor(vendor), { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not add vendor." }, { status: 500 });
  }
}
