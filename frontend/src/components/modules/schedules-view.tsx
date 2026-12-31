"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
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
import { formatDateTime, fromDatetimeLocalValue, toDatetimeLocalValue } from "@/lib/format";
import { getErrorMessage } from "@/lib/http";
import { coachService } from "@/services/coach-service";
import { courseService } from "@/services/course-service";
import { scheduleService } from "@/services/schedule-service";
import type { PageResult } from "@/types/api";
import type { Coach, Course, Schedule } from "@/types/domain";

interface ScheduleForm {
  courseId: string;
  coachId: string;
  startTime: string;
  endTime: string;
  venue: string;
  capacity: string;
}

const EMPTY_FORM: ScheduleForm = {
  courseId: "",
  coachId: "",
  startTime: "",
  endTime: "",
  venue: "",
  capacity: "10",
};
const PAGE_SIZE = 10;

export function SchedulesView() {
  const [page, setPage] = useState(1);
  const [courseFilter, setCourseFilter] = useState("");
  const [coachFilter, setCoachFilter] = useState("");
  const [applied, setApplied] = useState({ courseId: "", coachId: "" });

  const [data, setData] = useState<PageResult<Schedule>>({ list: [], total: 0, page: 1, size: PAGE_SIZE });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [courses, setCourses] = useState<Course[]>([]);
  const [coaches, setCoaches] = useState<Coach[]>([]);
  useEffect(() => {
    let cancelled = false;
    Promise.all([courseService.all(), coachService.all()])
      .then(([courseList, coachList]) => {
        if (cancelled) return;
        setCourses(courseList);
        setCoaches(coachList);
      })
      .catch(() => {
        // 下拉选项加载失败不阻塞列表展示
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const load = useCallback(async () => {
    await Promise.resolve();
    setLoading(true);
    setError(null);
    try {
      const result = await scheduleService.page({
        courseId: applied.courseId ? Number(applied.courseId) : undefined,
        coachId: applied.coachId ? Number(applied.coachId) : undefined,
        page,
        size: PAGE_SIZE,
      });
      setData(result);
    } catch (err) {
      setError(getErrorMessage(err, "加载排期列表失败"));
    } finally {
      setLoading(false);
    }
  }, [applied, page]);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    setPage(1);
    setApplied({ courseId: courseFilter, coachId: coachFilter });
  };

  const resetSearch = () => {
    setCourseFilter("");
    setCoachFilter("");
    setPage(1);
    setApplied({ courseId: "", coachId: "" });
  };

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Schedule | null>(null);
  const [form, setForm] = useState<ScheduleForm>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (schedule: Schedule) => {
    setEditing(schedule);
    setForm({
      courseId: String(schedule.courseId),
      coachId: String(schedule.coachId),
      startTime: toDatetimeLocalValue(schedule.startTime),
      endTime: toDatetimeLocalValue(schedule.endTime),
      venue: schedule.venue ?? "",
      capacity: String(schedule.capacity),
    });
    setFormError(null);
    setModalOpen(true);
  };

  const closeModal = () => {
    if (!saving) setModalOpen(false);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const courseId = Number(form.courseId);
    const coachId = Number(form.coachId);
    const capacity = Number(form.capacity);
    if (!courseId || !coachId) {
      setFormError("请选择课程与授课教练");
      return;
    }
    if (!form.startTime || !form.endTime) {
      setFormError("请选择开始时间与结束时间");
      return;
    }
    if (form.endTime <= form.startTime) {
      setFormError("结束时间必须晚于开始时间");
      return;
    }
    if (!Number.isInteger(capacity) || capacity < 1) {
      setFormError("容量必须为大于 0 的整数");
      return;
    }
    if (editing && capacity < editing.bookedCount) {
      setFormError(`容量不能小于已预约人数（${editing.bookedCount}）`);
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      const payload = {
        courseId,
        coachId,
        startTime: fromDatetimeLocalValue(form.startTime),
        endTime: fromDatetimeLocalValue(form.endTime),
        venue: form.venue.trim() || undefined,
        capacity,
      };
      if (editing) {
        await scheduleService.update(editing.id, payload);
      } else {
        await scheduleService.create(payload);
      }
      setModalOpen(false);
      setPage(1);
      await load();
    } catch (err) {
      setFormError(getErrorMessage(err, "保存失败"));
    } finally {
      setSaving(false);
    }
  };

  const [deleting, setDeleting] = useState<Schedule | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const handleDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    setDeleteError(null);
    try {
      await scheduleService.remove(deleting.id);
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
        title="排期管理"
        description="安排（课程 1:N 排期）与授课（教练 1:N 排期）：为课程指定授课教练、上课时间、场地与容量。"
        actions={
          <Button onClick={openCreate}>
            <Plus className="size-4" aria-hidden="true" />
            新增排期
          </Button>
        }
      />

      <Card className="overflow-hidden">
        <form onSubmit={handleSearch} className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-5 py-4">
          <select
            value={courseFilter}
            onChange={(event) => setCourseFilter(event.target.value)}
            aria-label="按课程筛选"
            className={`${inputClass} w-48`}
          >
            <option value="">全部课程</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.name}
              </option>
            ))}
          </select>
          <select
            value={coachFilter}
            onChange={(event) => setCoachFilter(event.target.value)}
            aria-label="按教练筛选"
            className={`${inputClass} w-40`}
          >
            <option value="">全部教练</option>
            {coaches.map((coach) => (
              <option key={coach.id} value={coach.id}>
                {coach.name}
              </option>
            ))}
          </select>
          <Button type="submit">查询</Button>
          <Button type="button" variant="ghost" onClick={resetSearch}>
            重置
          </Button>
        </form>

        <Table>
          <THead>
            <Tr>
              <Th>排期号</Th>
              <Th>课程</Th>
              <Th>授课教练</Th>
              <Th>开始时间</Th>
              <Th>结束时间</Th>
              <Th>场地</Th>
              <Th>预约情况</Th>
              <Th className="text-right">操作</Th>
            </Tr>
          </THead>
          <TBody>
            <TableMessage
              colSpan={8}
              loading={loading}
              error={error}
              empty={data.list.length === 0}
              emptyText="暂无排期数据"
            />
            {!loading &&
              !error &&
              data.list.map((schedule) => {
                const remaining = Math.max(schedule.capacity - schedule.bookedCount, 0);
                return (
                  <Tr key={schedule.id}>
                    <Td className="font-mono text-xs text-slate-500">S{String(schedule.id).padStart(4, "0")}</Td>
                    <Td className="font-medium text-slate-900">{schedule.courseName}</Td>
                    <Td>{schedule.coachName}</Td>
                    <Td className="text-slate-600">{formatDateTime(schedule.startTime)}</Td>
                    <Td className="text-slate-600">{formatDateTime(schedule.endTime)}</Td>
                    <Td>{schedule.venue ?? "—"}</Td>
                    <Td>
                      <Badge tone={remaining === 0 ? "danger" : remaining <= 2 ? "warning" : "success"}>
                        {schedule.bookedCount} / {schedule.capacity}
                      </Badge>
                    </Td>
                    <Td className="text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(schedule)}>
                          <Pencil className="size-3.5" aria-hidden="true" />
                          编辑
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                          onClick={() => {
                            setDeleteError(null);
                            setDeleting(schedule);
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
        title={editing ? "编辑排期" : "新增排期"}
        description="结束时间必须晚于开始时间；容量不能小于已预约人数。"
        footer={
          <>
            <Button variant="outline" onClick={closeModal} disabled={saving}>
              取消
            </Button>
            <Button type="submit" form="schedule-form" loading={saving}>
              {editing ? "保存修改" : "确认新增"}
            </Button>
          </>
        }
      >
        <form id="schedule-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
          {formError && <Alert>{formError}</Alert>}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="课程" htmlFor="schedule-course" required>
              <select
                id="schedule-course"
                className={inputClass}
                value={form.courseId}
                onChange={(event) => setForm({ ...form, courseId: event.target.value })}
              >
                <option value="">请选择课程</option>
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.courseCode} · {course.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="授课教练" htmlFor="schedule-coach" required>
              <select
                id="schedule-coach"
                className={inputClass}
                value={form.coachId}
                onChange={(event) => setForm({ ...form, coachId: event.target.value })}
              >
                <option value="">请选择教练</option>
                {coaches.map((coach) => (
                  <option key={coach.id} value={coach.id}>
                    {coach.name}
                    {coach.status === "INACTIVE" ? "（离职）" : ""}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="开始时间" htmlFor="schedule-start" required>
              <input
                id="schedule-start"
                type="datetime-local"
                className={inputClass}
                value={form.startTime}
                onChange={(event) => setForm({ ...form, startTime: event.target.value })}
              />
            </Field>
            <Field label="结束时间" htmlFor="schedule-end" required>
              <input
                id="schedule-end"
                type="datetime-local"
                className={inputClass}
                value={form.endTime}
                onChange={(event) => setForm({ ...form, endTime: event.target.value })}
              />
            </Field>
            <Field label="场地" htmlFor="schedule-venue">
              <input
                id="schedule-venue"
                className={inputClass}
                value={form.venue}
                onChange={(event) => setForm({ ...form, venue: event.target.value })}
                placeholder="如 瑜伽室 / 力量区"
              />
            </Field>
            <Field label="容量（人）" htmlFor="schedule-capacity" required>
              <input
                id="schedule-capacity"
                type="number"
                min="1"
                step="1"
                className={inputClass}
                value={form.capacity}
                onChange={(event) => setForm({ ...form, capacity: event.target.value })}
              />
            </Field>
            {editing && (
              <p className="text-xs text-slate-500 sm:col-span-2">
                当前排期：{editing.courseName} · {editing.coachName} · 已预约 {editing.bookedCount} / {editing.capacity}
              </p>
            )}
            {!editing && courses.length === 0 && (
              <p className="text-xs text-amber-600 sm:col-span-2">暂无可选课程，请先到「课程管理」创建课程与教练。</p>
            )}
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={deleting !== null}
        title="删除排期"
        description={
          deleting
            ? `确认删除排期「${deleting.courseName} · ${deleting.coachName} · ${formatDateTime(deleting.startTime)}」吗？存在预约记录的排期不可删除。`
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
