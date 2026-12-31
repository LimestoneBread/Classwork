"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Field } from "@/components/ui/field";
import { inputClass } from "@/components/ui/form";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { Table, TBody, Td, Th, THead, TableMessage, Tr } from "@/components/ui/table";
import { COURSE_TYPES, courseTypeLabel } from "@/lib/constants";
import { formatCurrency } from "@/lib/format";
import { getErrorMessage } from "@/lib/http";
import { courseService } from "@/services/course-service";
import type { PageResult } from "@/types/api";
import type { Course } from "@/types/domain";

interface CourseForm {
  courseCode: string;
  name: string;
  type: string;
  duration: string;
  price: string;
}

const EMPTY_FORM: CourseForm = { courseCode: "", name: "", type: "STRENGTH", duration: "60", price: "" };
const PAGE_SIZE = 10;

export function CoursesView() {
  const [page, setPage] = useState(1);
  const [keyword, setKeyword] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [applied, setApplied] = useState({ name: "", type: "" });

  const [data, setData] = useState<PageResult<Course>>({ list: [], total: 0, page: 1, size: PAGE_SIZE });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    await Promise.resolve();
    setLoading(true);
    setError(null);
    try {
      const result = await courseService.page({
        name: applied.name || undefined,
        type: applied.type || undefined,
        page,
        size: PAGE_SIZE,
      });
      setData(result);
    } catch (err) {
      setError(getErrorMessage(err, "加载课程列表失败"));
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
    setApplied({ name: keyword.trim(), type: typeFilter });
  };

  const resetSearch = () => {
    setKeyword("");
    setTypeFilter("");
    setPage(1);
    setApplied({ name: "", type: "" });
  };

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Course | null>(null);
  const [form, setForm] = useState<CourseForm>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (course: Course) => {
    setEditing(course);
    setForm({
      courseCode: course.courseCode,
      name: course.name,
      type: course.type ?? "OTHER",
      duration: String(course.duration),
      price: String(course.price),
    });
    setFormError(null);
    setModalOpen(true);
  };

  const closeModal = () => {
    if (!saving) setModalOpen(false);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const duration = Number(form.duration);
    const price = Number(form.price);
    if (!form.courseCode.trim() || !form.name.trim()) {
      setFormError("请填写课程编码和课程名称");
      return;
    }
    if (!Number.isInteger(duration) || duration < 1) {
      setFormError("课程时长必须为大于 0 的整数（分钟）");
      return;
    }
    if (Number.isNaN(price) || price < 0) {
      setFormError("请输入正确的课程价格");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      const payload = {
        courseCode: form.courseCode.trim(),
        name: form.name.trim(),
        type: form.type,
        duration,
        price,
      };
      if (editing) {
        await courseService.update(editing.id, payload);
      } else {
        await courseService.create(payload);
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

  const [deleting, setDeleting] = useState<Course | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const handleDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    setDeleteError(null);
    try {
      await courseService.remove(deleting.id);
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
        title="课程管理"
        description="维护课程模板（编码、类型、时长与价格）；具体上课时间、教练与场地在「排期管理」中安排。"
        actions={
          <Button onClick={openCreate}>
            <Plus className="size-4" aria-hidden="true" />
            新增课程
          </Button>
        }
      />

      <Card className="overflow-hidden">
        <form onSubmit={handleSearch} className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-5 py-4">
          <input
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="按课程名称搜索"
            aria-label="按课程名称搜索"
            className={`${inputClass} w-52`}
          />
          <select
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value)}
            aria-label="按类型筛选"
            className={`${inputClass} w-40`}
          >
            <option value="">全部类型</option>
            {COURSE_TYPES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
          <Button type="submit">
            <Search className="size-4" aria-hidden="true" />
            查询
          </Button>
          <Button type="button" variant="ghost" onClick={resetSearch}>
            重置
          </Button>
        </form>

        <Table>
          <THead>
            <Tr>
              <Th>课程编码</Th>
              <Th>课程名称</Th>
              <Th>类型</Th>
              <Th>时长</Th>
              <Th>价格</Th>
              <Th className="text-right">操作</Th>
            </Tr>
          </THead>
          <TBody>
            <TableMessage
              colSpan={6}
              loading={loading}
              error={error}
              empty={data.list.length === 0}
              emptyText="暂无课程数据"
            />
            {!loading &&
              !error &&
              data.list.map((course) => (
                <Tr key={course.id}>
                  <Td className="font-mono text-xs text-slate-500">{course.courseCode}</Td>
                  <Td className="font-medium text-slate-900">{course.name}</Td>
                  <Td>{courseTypeLabel(course.type)}</Td>
                  <Td>{course.duration} 分钟</Td>
                  <Td>{formatCurrency(course.price)}</Td>
                  <Td className="text-right">
                    <div className="inline-flex items-center gap-1">
                      <Button variant="ghost" size="sm" onClick={() => openEdit(course)}>
                        <Pencil className="size-3.5" aria-hidden="true" />
                        编辑
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                        onClick={() => {
                          setDeleteError(null);
                          setDeleting(course);
                        }}
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                        删除
                      </Button>
                    </div>
                  </Td>
                </Tr>
              ))}
          </TBody>
        </Table>
        <Pagination page={page} size={PAGE_SIZE} total={data.total} onChange={setPage} />
      </Card>

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editing ? "编辑课程" : "新增课程"}
        description="已安排排期的课程不可删除。"
        footer={
          <>
            <Button variant="outline" onClick={closeModal} disabled={saving}>
              取消
            </Button>
            <Button type="submit" form="course-form" loading={saving}>
              {editing ? "保存修改" : "确认新增"}
            </Button>
          </>
        }
      >
        <form id="course-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
          {formError && <Alert>{formError}</Alert>}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="课程编码" htmlFor="course-code" required>
              <input
                id="course-code"
                className={inputClass}
                value={form.courseCode}
                onChange={(event) => setForm({ ...form, courseCode: event.target.value })}
                placeholder="如 CRS001"
              />
            </Field>
            <Field label="课程名称" htmlFor="course-name" required>
              <input
                id="course-name"
                className={inputClass}
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="如 力量入门"
              />
            </Field>
            <Field label="课程类型" htmlFor="course-type">
              <select
                id="course-type"
                className={inputClass}
                value={form.type}
                onChange={(event) => setForm({ ...form, type: event.target.value })}
              >
                {COURSE_TYPES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="时长（分钟）" htmlFor="course-duration" required>
              <input
                id="course-duration"
                type="number"
                min="1"
                step="1"
                className={inputClass}
                value={form.duration}
                onChange={(event) => setForm({ ...form, duration: event.target.value })}
              />
            </Field>
            <Field label="价格（元）" htmlFor="course-price" required className="sm:col-span-2">
              <input
                id="course-price"
                type="number"
                min="0"
                step="0.01"
                className={inputClass}
                value={form.price}
                onChange={(event) => setForm({ ...form, price: event.target.value })}
                placeholder="0.00"
              />
            </Field>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={deleting !== null}
        title="删除课程"
        description={deleting ? `确认删除课程「${deleting.name}」（${deleting.courseCode}）吗？已安排排期的课程不可删除。` : ""}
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
