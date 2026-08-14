import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { connectDB } from "@/lib/mongodb";
import { Budget } from "@/models/Budget";

export default async function HomePage() {
  const session = await getSession();

  if (!session?.user?.id) {
    redirect("/login");
  }

  await connectDB();
  const budget = await Budget.findOne({ userId: session.user.id })
    .sort({ createdAt: -1 })
    .lean();

  if (budget) {
    redirect(`/budget/${budget._id.toString()}`);
  }

  redirect("/budget/new");
}
