"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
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
import { COACH_STATUS, statusMeta } from "@/lib/constants";
import { formatCurrency } from "@/lib/format";
import { getErrorMessage } from "@/lib/http";
import { coachService } from "@/services/coach-service";
import type { PageResult } from "@/types/api";
import type { Coach, CoachStatus } from "@/types/domain";

interface CoachForm {
  name: string;
  phone: string;
  specialty: string;
  hourlyFee: string;
  status: CoachStatus;
}

const EMPTY_FORM: CoachForm = { name: "", phone: "", specialty: "", hourlyFee: "", status: "ACTIVE" };
const PAGE_SIZE = 10;

export function CoachesView() {
  const [page, setPage] = useState(1);
  const [keyword, setKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [applied, setApplied] = useState({ name: "", status: "" });

  const [data, setData] = useState<PageResult<Coach>>({ list: [], total: 0, page: 1, size: PAGE_SIZE });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    await Promise.resolve();
    setLoading(true);
    setError(null);
    try {
      const result = await coachService.page({
        name: applied.name || undefined,
        status: applied.status || undefined,
        page,
        size: PAGE_SIZE,
      });
      setData(result);
    } catch (err) {
      setError(getErrorMessage(err, "加载教练列表失败"));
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
    setApplied({ name: keyword.trim(), status: statusFilter });
  };

  const resetSearch = () => {
    setKeyword("");
    setStatusFilter("");
    setPage(1);
    setApplied({ name: "", status: "" });
  };

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Coach | null>(null);
  const [form, setForm] = useState<CoachForm>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (coach: Coach) => {
    setEditing(coach);
    setForm({
      name: coach.name,
      phone: coach.phone ?? "",
      specialty: coach.specialty ?? "",
      hourlyFee: String(coach.hourlyFee),
      status: coach.status,
    });
    setFormError(null);
    setModalOpen(true);
  };

  const closeModal = () => {
    if (!saving) setModalOpen(false);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const hourlyFee = Number(form.hourlyFee);
    if (!form.name.trim()) {
      setFormError("请填写教练姓名");
      return;
    }
    if (form.phone.trim() && !/^\d{6,20}$/.test(form.phone.trim())) {
      setFormError("手机号需为 6-20 位数字或留空");
      return;
    }
    if (Number.isNaN(hourlyFee) || hourlyFee < 0) {
      setFormError("请输入正确的课时费");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      const payload = {
        name: form.name.trim(),
        phone: form.phone.trim() || undefined,
        specialty: form.specialty.trim() || undefined,
        hourlyFee,
        status: form.status,
      };
      if (editing) {
        await coachService.update(editing.id, payload);
      } else {
        await coachService.create(payload);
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

  const [deleting, setDeleting] = useState<Coach | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const handleDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    setDeleteError(null);
    try {
      await coachService.remove(deleting.id);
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
        title="教练管理"
        description="管理教练档案、专长、课时费与在职状态；名下存在排期的教练不可删除。"
        actions={
          <Button onClick={openCreate}>
            <Plus className="size-4" aria-hidden="true" />
            新增教练
          </Button>
        }
      />

      <Card className="overflow-hidden">
        <form onSubmit={handleSearch} className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-5 py-4">
          <input
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="按姓名搜索"
            aria-label="按姓名搜索"
            className={`${inputClass} w-52`}
          />
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="按状态筛选"
            className={`${inputClass} w-36`}
          >
            <option value="">全部状态</option>
            {Object.entries(COACH_STATUS).map(([value, meta]) => (
              <option key={value} value={value}>
                {meta.label}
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
              <Th>教练号</Th>
              <Th>姓名</Th>
              <Th>手机号</Th>
              <Th>专长</Th>
              <Th>课时费</Th>
              <Th>状态</Th>
              <Th className="text-right">操作</Th>
            </Tr>
          </THead>
          <TBody>
            <TableMessage
              colSpan={7}
              loading={loading}
              error={error}
              empty={data.list.length === 0}
              emptyText="暂无教练数据"
            />
            {!loading &&
              !error &&
              data.list.map((coach) => {
                const meta = statusMeta(COACH_STATUS, coach.status);
                return (
                  <Tr key={coach.id}>
                    <Td className="font-mono text-xs text-slate-500">C{String(coach.id).padStart(3, "0")}</Td>
                    <Td className="font-medium text-slate-900">{coach.name}</Td>
                    <Td>{coach.phone ?? "—"}</Td>
                    <Td>{coach.specialty ?? "—"}</Td>
                    <Td>{formatCurrency(coach.hourlyFee)}</Td>
                    <Td>
                      <Badge tone={meta.tone} dot>
                        {meta.label}
                      </Badge>
                    </Td>
                    <Td className="text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(coach)}>
                          <Pencil className="size-3.5" aria-hidden="true" />
                          编辑
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                          onClick={() => {
                            setDeleteError(null);
                            setDeleting(coach);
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
        title={editing ? "编辑教练" : "新增教练"}
        description="教练通过排期与课程关联（授课）。"
        footer={
          <>
            <Button variant="outline" onClick={closeModal} disabled={saving}>
              取消
            </Button>
            <Button type="submit" form="coach-form" loading={saving}>
              {editing ? "保存修改" : "确认新增"}
            </Button>
          </>
        }
      >
        <form id="coach-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
          {formError && <Alert>{formError}</Alert>}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="姓名" htmlFor="coach-name" required>
              <input
                id="coach-name"
                className={inputClass}
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="请输入教练姓名"
              />
            </Field>
            <Field label="手机号" htmlFor="coach-phone">
              <input
                id="coach-phone"
                className={inputClass}
                value={form.phone}
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
                placeholder="选填，6-20 位数字"
              />
            </Field>
            <Field label="专长" htmlFor="coach-specialty">
              <input
                id="coach-specialty"
                className={inputClass}
                value={form.specialty}
                onChange={(event) => setForm({ ...form, specialty: event.target.value })}
                placeholder="如 力量训练 / 瑜伽"
              />
            </Field>
            <Field label="课时费（元）" htmlFor="coach-fee" required>
              <input
                id="coach-fee"
                type="number"
                min="0"
                step="0.01"
                className={inputClass}
                value={form.hourlyFee}
                onChange={(event) => setForm({ ...form, hourlyFee: event.target.value })}
                placeholder="0.00"
              />
            </Field>
            <Field label="在职状态" htmlFor="coach-status" className="sm:col-span-2">
              <select
                id="coach-status"
                className={inputClass}
                value={form.status}
                onChange={(event) => setForm({ ...form, status: event.target.value as CoachStatus })}
              >
                {Object.entries(COACH_STATUS).map(([value, meta]) => (
                  <option key={value} value={value}>
                    {meta.label}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={deleting !== null}
        title="删除教练"
        description={deleting ? `确认删除教练「${deleting.name}」吗？名下存在排期的教练不可删除。` : ""}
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
