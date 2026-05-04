"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import {
  confirmReservation,
  getReservation,
  releaseReservation,
  type ReservationDetails,
} from "@/lib/api";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CountdownTimer } from "@/components/countdown-timer";
import { StatusBadge } from "@/components/status-badge";

export default function ReservationPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? "";
  const [reservation, setReservation] = useState<ReservationDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [releasing, setReleasing] = useState(false);
  const [expired, setExpired] = useState(false);
  const [message, setMessage] = useState("");

  const loadReservation = useCallback(async () => {
    if (!id) {
      return;
    }

    try {
      const data = await getReservation(id);
      setReservation(data);
      setExpired(false);
    } catch (error) {
      const apiError = error as { status?: number; message?: string };
      if (apiError.status === 410) {
        setExpired(true);
        setMessage("This reservation has expired");
      } else {
        setMessage(apiError.message ?? "Unable to load reservation");
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void Promise.resolve().then(() => loadReservation());
  }, [loadReservation]);

  const terminal = expired || reservation?.status === "CONFIRMED" || reservation?.status === "RELEASED";

  async function handleConfirm() {
    setConfirming(true);
    setMessage("");
    try {
      const response = await confirmReservation(id, crypto.randomUUID());
      setReservation(response.reservation);
      toast.success("Purchase confirmed");
    } catch (error) {
      const apiError = error as { status?: number; message?: string };
      if (apiError.status === 410) {
        setExpired(true);
        setMessage("Reservation expired");
      } else {
        toast.error(apiError.message ?? "Unable to confirm reservation");
      }
    } finally {
      setConfirming(false);
    }
  }

  async function handleRelease() {
    setReleasing(true);
    setMessage("");
    try {
      const response = await releaseReservation(id);
      setReservation(response.reservation);
      toast.success("Reservation cancelled and stock released");
    } catch (error) {
      const apiError = error as { message?: string };
      toast.error(apiError.message ?? "Unable to cancel reservation");
    } finally {
      setReleasing(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-950">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <Link href="/" className="text-sm font-medium text-teal-700 hover:text-teal-800">
              Back to inventory
            </Link>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight">Checkout reservation</h1>
          </div>
          {reservation ? (
            <StatusBadge status={expired ? "EXPIRED" : reservation.status} />
          ) : (
            <Badge className="border-slate-200 bg-slate-100 text-slate-600">Loading</Badge>
          )}
        </div>

        {loading ? (
          <Card>
            <CardHeader className="space-y-3">
              <Skeleton className="h-6 w-64" />
              <Skeleton className="h-4 w-40" />
            </CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-10 w-full" />
            </CardContent>
          </Card>
        ) : reservation ? (
          <Card>
            <CardHeader className="border-b border-slate-200">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="text-xl font-semibold">{reservation.product.name}</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {reservation.product.sku} · {reservation.warehouse.name}
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-sm text-slate-500">Reserved quantity</p>
                  <p className="text-2xl font-semibold tabular-nums">{reservation.quantity}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              <div className="rounded-lg border border-teal-100 bg-teal-50 p-6 text-center">
                <p className="text-sm font-medium text-teal-700">Reservation expires in</p>
                <div className="mt-2 text-6xl font-semibold tracking-tight">
                  {terminal ? "00:00" : (
                    <CountdownTimer expiresAt={reservation.expiresAt} onExpire={() => setExpired(true)} />
                  )}
                </div>
              </div>

              {expired ? (
                <Alert variant="destructive">This reservation has expired</Alert>
              ) : null}
              {message && !expired ? <Alert variant="destructive">{message}</Alert> : null}
              {reservation.status === "CONFIRMED" ? (
                <Alert variant="success" className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4" />
                  Purchase confirmed successfully.
                </Alert>
              ) : null}
              {reservation.status === "RELEASED" && !expired ? (
                <Alert>Reservation cancelled. Stock has been released.</Alert>
              ) : null}

              <div className="flex flex-col gap-3 sm:flex-row">
                <Button
                  className="flex-1"
                  loading={confirming}
                  disabled={terminal || releasing}
                  onClick={handleConfirm}
                >
                  Confirm Purchase
                </Button>
                <Button
                  className="flex-1"
                  variant="outline"
                  loading={releasing}
                  disabled={terminal || confirming}
                  onClick={handleRelease}
                >
                  Cancel Reservation
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Alert variant="destructive">{message || "Reservation not found"}</Alert>
        )}
      </div>
    </main>
  );
}
