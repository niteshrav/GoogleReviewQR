import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { ReviewPageFrame } from "@frontend/components/customer/review-page-frame";
import { FeedbackForm } from "@frontend/components/feedback/feedback-form";
import { getCustomerBusinessBySlug } from "@frontend/lib/customer-business";

/** Private feedback — same short cache as the QR landing page. */
export const revalidate = 60;

type FeedbackPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function FeedbackPage({ params }: FeedbackPageProps) {
  const { slug } = await params;
  const business = await getCustomerBusinessBySlug(slug);
  const common = await getTranslations("common");

  if (!business) {
    notFound();
  }

  return (
    <ReviewPageFrame name={business.name} logoUrl={business.logoUrl} tagline={business.tagline}>
      <Link
        href={`/r/${slug}`}
        prefetch
        className="mt-6 inline-flex min-h-[44px] items-center gap-1 self-start text-base font-medium text-[#1e88e5] hover:underline"
      >
        ← {common("back")}
      </Link>

      <div className="mt-2 min-w-0">
        <FeedbackForm
          businessSlug={slug}
          businessName={business.name}
          googleReviewUrl={business.googleReviewUrl}
          justdialReviewUrl={business.justdialReviewUrl}
        />
      </div>
    </ReviewPageFrame>
  );
}
