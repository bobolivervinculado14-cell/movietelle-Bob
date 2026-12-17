"use client";

import Link from "next/link";
import {
  ArrowLeft,
  BedDouble,
  CalendarDays,
  Check,
  MapPin,
  Phone,
  Sparkles,
  Users,
} from "lucide-react";
import { PublicContainer } from "@/components/layout/public/public-container";
import { BookingSearchForm } from "@/components/public/booking-search-form";
import { PropertyBackdrop } from "@/components/public/property-visual";
import { RoomTypeCard } from "@/components/public/room-type-card";
import { useAppData } from "@/components/providers/app-data-provider";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageSkeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/format";
import type { Property } from "@/types/domain";

function SectionHeading({
  eyebrow,
  title,
  id,
}: {
  eyebrow: string;
  title: string;
  id?: string;
}) {
  return (
    <div>
      <p className="text-[10px] font-semibold tracking-[0.18em] text-primary uppercase">
        {eyebrow}
      </p>
      <h2
        id={id}
        className="mt-1.5 text-2xl font-semibold tracking-[-0.02em] text-ink"
      >
        {title}
      </h2>
    </div>
  );
}

function Fact({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-surface px-4 py-4 sm:px-5">
      <p className="text-[10px] font-semibold tracking-[0.16em] text-muted uppercase">
        {label}
      </p>
      <p className="mt-1 text-sm font-semibold text-ink">{children}</p>
    </div>
  );
}

function PhotoStrip({ property }: { property: Property }) {
  const photos = property.photos.slice(1, 4);
  if (!photos.length) {
    return null;
  }
  return (
    <div className="mt-2 grid grid-cols-3 gap-2">
      {photos.map((label, index) => (
        <PropertyBackdrop
          key={`${label}-${index}`}
          accent={property.accent}
          angle={150 + index * 10}
          className="h-20 rounded-control border border-line sm:h-24"
        >
          <div className="absolute inset-x-3 bottom-2 flex items-center justify-between gap-2">
            <span className="truncate text-[10px] text-white/70">{label}</span>
            <span className="shrink-0 text-[9px] tracking-[0.1em] text-white/40 uppercase">
              Photo pending
            </span>
          </div>
        </PropertyBackdrop>
      ))}
    </div>
  );
}

export function PublicPropertyDetail({ slug }: { slug: string }) {
  const { data, ready } = useAppData();

  if (!ready) {
    return <PageSkeleton contentClassName="h-[640px]" />;
  }

  const property = data.properties.find(
    (item) => item.slug === slug || item.id === slug,
  );

  if (!property) {
    return (
      <div className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-8">
        <Card>
          <EmptyState
            icon={<MapPin className="size-4" aria-hidden />}
            title="Property not found"
            description="This property may have been removed, or the link may be incorrect."
            action={
              <Link
                href="/properties"
                className={buttonStyles({ variant: "primary", size: "sm" })}
              >
                Browse all properties
              </Link>
            }
          />
        </Card>
      </div>
    );
  }

  const roomTypes = data.roomTypes.filter(
    (type) => type.propertyId === property.id,
  );
  const startingRate = roomTypes.length
    ? Math.min(...roomTypes.map((type) => type.baseRate))
    : 0;
  const managerPhoneHref = `tel:${property.managerPhone.replace(/[^\d+]/g, "")}`;

  return (
    <PublicContainer>
      <Link
        href="/properties"
        className="inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.16em] text-muted uppercase transition-colors hover:text-primary"
      >
        <ArrowLeft className="size-3.5" aria-hidden />
        The collection
      </Link>

      <section className="relative mt-4 overflow-hidden rounded-card border border-line sm:mt-5">
        <PropertyBackdrop
          accent={property.accent}
          angle={135}
          className="h-[440px] sm:h-[540px]"
        >
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#141010]/90 via-[#141010]/30 to-transparent"
            aria-hidden
          />
          <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-5 sm:p-7">
            <span className="rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-white/80 uppercase backdrop-blur">
              Movietelle collection
            </span>
            {property.photos.length ? (
              <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[9px] tracking-[0.12em] text-white/55 uppercase backdrop-blur">
                Photo pending
              </span>
            ) : null}
          </div>

          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8">
            <p className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.18em] text-white/60 uppercase">
              <MapPin className="size-3" aria-hidden />
              {property.city}, {property.province}
            </p>
            <h1 className="mt-2 max-w-2xl font-heading text-4xl leading-[1.05] text-white sm:text-5xl">
              {property.name}
            </h1>
            <p className="mt-3 line-clamp-2 max-w-xl text-sm leading-6 text-white/75 sm:line-clamp-3">
              {property.description}
            </p>
            <p className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[10px] font-semibold tracking-[0.14em] text-white/55 uppercase">
              <span>
                {roomTypes.length} room{" "}
                {roomTypes.length === 1 ? "type" : "types"}
              </span>
              <span>Check-in {property.checkInTime}</span>
              <span>Check-out {property.checkOutTime}</span>
            </p>
          </div>
        </PropertyBackdrop>
      </section>

      <PhotoStrip property={property} />

      <div className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-4">
        <Fact label="Check-in">From {property.checkInTime}</Fact>
        <Fact label="Check-out">By {property.checkOutTime}</Fact>
        <Fact label="Room types">{roomTypes.length} to choose from</Fact>
        <Fact label="Rooms from">
          <span className="text-base">{formatCurrency(startingRate)}</span>
          <span className="text-xs font-normal text-muted"> / night</span>
        </Fact>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.16em] text-muted uppercase">
          <Sparkles className="size-3 text-primary" aria-hidden />
          In every stay
        </span>
        {property.amenities.map((amenity) => (
          <Badge key={amenity} tone="neutral" className="bg-surface">
            {amenity}
          </Badge>
        ))}
        <span className="flex items-center gap-1.5 text-[11px] text-muted sm:ml-auto">
          <MapPin className="size-3.5" aria-hidden />
          {property.address}
        </span>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_360px] lg:items-start">
        <div className="space-y-10">
          <section aria-labelledby="rooms-heading">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
              <SectionHeading
                eyebrow="The accommodation"
                title="Choose your room"
                id="rooms-heading"
              />
              <span className="pb-1 text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">
                Rates per night
              </span>
            </div>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
              Each room type is looked after with the same care — soft linens,
              quiet corners, and a rate that covers up to the stated occupancy.
            </p>
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              {roomTypes.map((roomType) => (
                <RoomTypeCard
                  key={roomType.id}
                  roomType={roomType}
                  property={property}
                  nightlyRate={roomType.baseRate}
                  action={
                    <Link
                      href={`/search?property=${property.slug}`}
                      className={buttonStyles({ size: "sm" })}
                    >
                      Check dates
                    </Link>
                  }
                />
              ))}
            </div>
          </section>

          <section
            aria-labelledby="know-heading"
            className="rounded-card border border-line bg-surface p-6 sm:p-7"
          >
            <SectionHeading
              eyebrow="Before you arrive"
              title="Good to know"
              id="know-heading"
            />
            <div className="mt-6 grid gap-6 text-xs leading-6 text-muted sm:grid-cols-2">
              <div>
                <p className="flex items-center gap-2 font-semibold text-ink">
                  <CalendarDays className="size-3.5 text-primary" aria-hidden />
                  Arrival & departure
                </p>
                <p className="mt-1">
                  Check-in from {property.checkInTime}, check-out by{" "}
                  {property.checkOutTime}. Times are shown in Philippine time.
                </p>
              </div>
              <div>
                <p className="flex items-center gap-2 font-semibold text-ink">
                  <Users className="size-3.5 text-primary" aria-hidden />
                  Occupancy
                </p>
                <p className="mt-1">
                  Each room type lists its maximum occupancy. Children count
                  toward the room capacity.
                </p>
              </div>
              <div>
                <p className="flex items-center gap-2 font-semibold text-ink">
                  <BedDouble className="size-3.5 text-primary" aria-hidden />
                  Room features
                </p>
                <p className="mt-1">
                  {property.amenities.slice(0, 4).join(" · ")}
                </p>
              </div>
              <div>
                <p className="flex items-center gap-2 font-semibold text-ink">
                  <Check className="size-3.5 text-primary" aria-hidden />
                  What&apos;s included
                </p>
                <p className="mt-1">
                  Direct confirmation, a guest portal for arrival details, and a
                  host who knows the property.
                </p>
              </div>
            </div>
          </section>

          <section aria-labelledby="rules-heading">
            <div className="border-b border-line pb-4">
              <SectionHeading
                eyebrow="House notes"
                title="House rules"
                id="rules-heading"
              />
            </div>
            <ul className="mt-5 grid gap-3 text-xs leading-6 text-muted sm:grid-cols-2">
              {property.houseRules.map((rule) => (
                <li key={rule} className="flex gap-2">
                  <Check
                    className="mt-1 size-3.5 shrink-0 text-success"
                    aria-hidden
                  />
                  {rule}
                </li>
              ))}
            </ul>
          </section>

          <section className="flex flex-col gap-5 rounded-card border border-primary/20 bg-primary/6 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/12 text-primary">
                <Users className="size-4" aria-hidden />
              </span>
              <div>
                <p className="text-[10px] font-semibold tracking-[0.18em] text-primary uppercase">
                  Your host
                </p>
                <p className="mt-1 font-heading text-xl text-ink">
                  {property.managerName}
                </p>
                <p className="mt-1 text-xs leading-6 text-muted">
                  Questions about the rooms or your arrival? Reach out before
                  you book.
                </p>
              </div>
            </div>
            <a
              href={managerPhoneHref}
              className={buttonStyles({ variant: "outline", size: "sm" })}
            >
              <Phone className="size-3.5" aria-hidden />
              {property.managerPhone}
            </a>
          </section>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-24">
          <p className="text-[10px] font-semibold tracking-[0.18em] text-primary uppercase">
            Reserve your stay
          </p>
          <BookingSearchForm
            initial={{ property: property.slug }}
            variant="card"
            submitLabel="See available rooms"
          />
          <p className="px-1 text-[11px] leading-5 text-muted">
            Availability is calculated from confirmed reservations, active
            booking holds, and rooms blocked for maintenance.
          </p>
          <div className="rounded-card border border-line bg-surface px-4 py-3">
            <p className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.16em] text-muted uppercase">
              <Phone className="size-3 text-primary" aria-hidden />
              Concierge
            </p>
            <a
              href={managerPhoneHref}
              className="mt-1 block text-xs text-ink transition-colors hover:text-primary"
            >
              {property.managerName} · {property.managerPhone}
            </a>
          </div>
        </aside>
      </div>
    </PublicContainer>
  );
}
