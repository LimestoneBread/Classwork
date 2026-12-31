"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Check, Plus, RotateCcw, Trash2, X } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Field } from "@/components/ui/field";
import { inputClass } from "@/components/ui/form";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { Table, TBody, Td, Th, THead, TableMessage, Tr } from "@/components/ui/table";
import { BOOKING_STATUS, statusMeta } from "@/lib/constants";
import { formatDateTime } from "@/lib/format";
import { getErrorMessage } from "@/lib/http";
import { bookingService } from "@/services/booking-service";
import { memberService } from "@/services/member-service";
import { scheduleService } from "@/services/schedule-service";
import type { PageResult } from "@/types/api";
import type { Booking, BookingStatus, Member, Schedule } from "@/types/domain";

interface BookingForm {
  memberId: string;
  scheduleId: string;
}

const EMPTY_FORM: BookingForm = { memberId: "", scheduleId: "" };
const PAGE_SIZE = 10;

export function BookingsView() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [appliedStatus, setAppliedStatus] = useState("");

  const [data, setData] = useState<PageResult<Booking>>({ list: [], total: 0, page: 1, size: PAGE_SIZE });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = useCallback(async () => {
    await Promise.resolve();
    setLoading(true);
    setError(null);
    try {
      const result = await bookingService.page({
        status: appliedStatus || undefined,
        page,
        size: PAGE_SIZE,
      });
      setData(result);
    } catch (err) {
      setError(getErrorMessage(err, "加载预约列表失败"));
    } finally {
      setLoading(false);
    }
  }, [appliedStatus, page]);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    setPage(1);
    setAppliedStatus(statusFilter);
  };

  const resetSearch = () => {
    setStatusFilter("");
    setPage(1);
    setAppliedStatus("");
  };

  // 新增预约弹窗
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<BookingForm>(EMPTY_FORM);
  const [members, setMembers] = useState<Member[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [optionsError, setOptionsError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const loadOptions = async () => {
    setOptionsError(null);
    try {
      const [memberList, scheduleList] = await Promise.all([memberService.all(), scheduleService.all()]);
      setMembers(memberList);
      setSchedules(scheduleList);
    } catch (err) {
      setOptionsError(getErrorMessage(err, "加载会员 / 排期选项失败"));
    }
  };

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setFormError(null);
    setOptionsError(null);
    setModalOpen(true);
    void loadOptions();
  };

  const closeModal = () => {
    if (!saving) setModalOpen(false);
  };

  const selectedSchedule = schedules.find((item) => String(item.id) === form.scheduleId);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const memberId = Number(form.memberId);
    const scheduleId = Number(form.scheduleId);
    if (!memberId || !scheduleId) {
      setFormError("请选择会员与排期");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      await bookingService.create({ memberId, scheduleId });
      setModalOpen(false);
      setPage(1);
      await load();
    } catch (err) {
      setFormError(getErrorMessage(err, "预约失败"));
    } finally {
      setSaving(false);
    }
  };

  const changeStatus = async (booking: Booking, status: BookingStatus) => {
    setBusyId(booking.id);
    setActionError(null);
    try {
      await bookingService.updateStatus(booking.id, status);
      await load();
    } catch (err) {
      setActionError(getErrorMessage(err, "更新预约状态失败"));
    } finally {
      setBusyId(null);
    }
  };

  const [deleting, setDeleting] = useState<Booking | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const handleDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    setDeleteError(null);
    try {
      await bookingService.remove(deleting.id);
      setDeleting(null);
      await load();
    } catch (err) {
      setDeleteError(getErrorMessage(err, "删除失败"));
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="课程预约"
        description="预约（会员 M:N 排期）：为会员预约具体排期，自动校验名额上限与重复预约；支持到课、取消与恢复。"
        actions={
          <Button onClick={openCreate}>
            <Plus className="size-4" aria-hidden="true" />
            新增预约
          </Button>
        }
      />

      <Card className="overflow-hidden">
        <form onSubmit={handleSearch} className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-5 py-4">
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="按预约状态筛选"
            className={`${inputClass} w-40`}
          >
            <option value="">全部状态</option>
            {Object.entries(BOOKING_STATUS).map(([value, meta]) => (
              <option key={value} value={value}>
                {meta.label}
              </option>
            ))}
          </select>
          <Button type="submit">查询</Button>
          <Button type="button" variant="ghost" onClick={resetSearch}>
            重置
          </Button>
        </form>

        {actionError && (
          <div className="px-5 pt-4">
            <Alert>{actionError}</Alert>
          </div>
        )}

        <Table>
          <THead>
            <Tr>
              <Th>会员</Th>
              <Th>手机号</Th>
              <Th>课程</Th>
              <Th>教练</Th>
              <Th>上课时间</Th>
              <Th>场地</Th>
              <Th>预约时间</Th>
              <Th>状态</Th>
              <Th className="text-right">操作</Th>
            </Tr>
          </THead>
          <TBody>
            <TableMessage
              colSpan={9}
              loading={loading}
              error={error}
              empty={data.list.length === 0}
              emptyText="暂无预约记录"
            />
            {!loading &&
              !error &&
              data.list.map((booking) => {
                const meta = statusMeta(BOOKING_STATUS, booking.status);
                const busy = busyId === booking.id;
                return (
                  <Tr key={booking.id}>
                    <Td className="font-medium text-slate-900">{booking.memberName}</Td>
                    <Td>{booking.memberPhone}</Td>
                    <Td>{booking.courseName}</Td>
                    <Td>{booking.coachName}</Td>
                    <Td className="text-slate-600">{formatDateTime(booking.startTime)}</Td>
                    <Td>{booking.venue ?? "—"}</Td>
                    <Td className="text-slate-500">{formatDateTime(booking.bookingTime)}</Td>
                    <Td>
                      <Badge tone={meta.tone} dot>
                        {meta.label}
                      </Badge>
                    </Td>
                    <Td className="text-right">
                      <div className="inline-flex items-center gap-1">
                        {booking.status === "BOOKED" && (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-emerald-700 hover:bg-emerald-50"
                              disabled={busy}
                              onClick={() => void changeStatus(booking, "ATTENDED")}
                            >
                              <Check className="size-3.5" aria-hidden="true" />
                              到课
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={busy}
                              onClick={() => void changeStatus(booking, "CANCELLED")}
                            >
                              <X className="size-3.5" aria-hidden="true" />
                              取消
                            </Button>
                          </>
                        )}
                        {(booking.status === "CANCELLED" || booking.status === "NO_SHOW") && (
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={busy}
                            onClick={() => void changeStatus(booking, "BOOKED")}
                          >
                            <RotateCcw className="size-3.5" aria-hidden="true" />
                            恢复预约
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                          onClick={() => {
                            setDeleteError(null);
                            setDeleting(booking);
                          }}
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                          删除
                        </Button>
                      </div>
                    </Td>
                  </Tr>
                );
              })}
          </TBody>
        </Table>
        <Pagination page={page} size={PAGE_SIZE} total={data.total} onChange={setPage} />
      </Card>

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title="新增预约"
        description="选择会员与排期；已满员的排期不可预约，同一会员同一排期仅可有一条有效预约。"
        footer={
          <>
            <Button variant="outline" onClick={closeModal} disabled={saving}>
              取消
            </Button>
            <Button type="submit" form="booking-form" loading={saving}>
              确认预约
            </Button>
          </>
        }
      >
        <form id="booking-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
          {formError && <Alert>{formError}</Alert>}
          {optionsError && <Alert tone="warning">{optionsError}</Alert>}
          <Field label="会员" htmlFor="booking-member" required>
            <select
              id="booking-member"
              className={inputClass}
              value={form.memberId}
              onChange={(event) => setForm({ ...form, memberId: event.target.value })}
            >
              <option value="">请选择会员</option>
              {members.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}（{member.phone}）
                  {member.status !== "ACTIVE" ? " · 非正常状态" : ""}
                </option>
              ))}
            </select>
          </Field>
          <Field
            label="排期"
            htmlFor="booking-schedule"
            required
            hint={
              selectedSchedule
                ? `剩余名额 ${Math.max(selectedSchedule.capacity - selectedSchedule.bookedCount, 0)} / ${selectedSchedule.capacity}`
                : "仅可预约尚有名额的排期"
            }
          >
            <select
              id="booking-schedule"
              className={inputClass}
              value={form.scheduleId}
              onChange={(event) => setForm({ ...form, scheduleId: event.target.value })}
            >
              <option value="">请选择排期</option>
              {schedules.map((schedule) => {
                const remaining = Math.max(schedule.capacity - schedule.bookedCount, 0);
                return (
                  <option key={schedule.id} value={schedule.id} disabled={remaining <= 0}>
                    {schedule.courseName} · {schedule.coachName} · {formatDateTime(schedule.startTime)}
                    {schedule.venue ? ` · ${schedule.venue}` : ""}（剩 {remaining}）
                  </option>
                );
              })}
            </select>
          </Field>
        </form>
      </Modal>

      <ConfirmDialog
        open={deleting !== null}
        title="删除预约记录"
        description={
          deleting
            ? `确认删除「${deleting.memberName}」对「${deleting.courseName}」的预约记录吗？删除后将释放该排期名额。`
            : ""
        }
        loading={deleteBusy}
        error={deleteError}
        onConfirm={() => void handleDelete()}
        onClose={() => {
          if (!deleteBusy) setDeleting(null);
        }}
      />
    </div>
  );
}
