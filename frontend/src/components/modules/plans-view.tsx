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
import { PLAN_STATUS, statusMeta } from "@/lib/constants";
import { formatCurrency } from "@/lib/format";
import { getErrorMessage } from "@/lib/http";
import { planService } from "@/services/plan-service";
import type { PageResult } from "@/types/api";
import type { Plan, PlanStatus } from "@/types/domain";

interface PlanForm {
  planCode: string;
  name: string;
  price: string;
  validDays: string;
  status: PlanStatus;
}

const EMPTY_FORM: PlanForm = { planCode: "", name: "", price: "", validDays: "30", status: "ACTIVE" };
const PAGE_SIZE = 10;

export function PlansView() {
  const [page, setPage] = useState(1);
  const [keyword, setKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [applied, setApplied] = useState({ name: "", status: "" });

  const [data, setData] = useState<PageResult<Plan>>({ list: [], total: 0, page: 1, size: PAGE_SIZE });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    await Promise.resolve();
    setLoading(true);
    setError(null);
    try {
      const result = await planService.page({
        name: applied.name || undefined,
        status: applied.status || undefined,
        page,
        size: PAGE_SIZE,
      });
      setData(result);
    } catch (err) {
      setError(getErrorMessage(err, "加载套餐列表失败"));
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
  const [editing, setEditing] = useState<Plan | null>(null);
  const [form, setForm] = useState<PlanForm>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (plan: Plan) => {
    setEditing(plan);
    setForm({
      planCode: plan.planCode,
      name: plan.name,
      price: String(plan.price),
      validDays: String(plan.validDays),
      status: plan.status,
    });
    setFormError(null);
    setModalOpen(true);
  };

  const closeModal = () => {
    if (!saving) setModalOpen(false);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const price = Number(form.price);
    const validDays = Number(form.validDays);
    if (!form.planCode.trim() || !form.name.trim()) {
      setFormError("请填写套餐编码和套餐名称");
      return;
    }
    if (Number.isNaN(price) || price < 0) {
      setFormError("请输入正确的价格");
      return;
    }
    if (!Number.isInteger(validDays) || validDays < 1) {
      setFormError("有效天数必须为大于 0 的整数");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      const payload = {
        planCode: form.planCode.trim(),
        name: form.name.trim(),
        price,
        validDays,
        status: form.status,
      };
      if (editing) {
        await planService.update(editing.id, payload);
      } else {
        await planService.create(payload);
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

  const [deleting, setDeleting] = useState<Plan | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const handleDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    setDeleteError(null);
    try {
      await planService.remove(deleting.id);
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
        title="会员卡类型"
        description="定义月卡、季卡、年卡、次卡等套餐的价格与有效天数，开卡时自动据此计算到期日期。"
        actions={
          <Button onClick={openCreate}>
            <Plus className="size-4" aria-hidden="true" />
            新增套餐
          </Button>
        }
      />

      <Card className="overflow-hidden">
        <form onSubmit={handleSearch} className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-5 py-4">
          <input
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="按套餐名称搜索"
            aria-label="按套餐名称搜索"
            className={`${inputClass} w-52`}
          />
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="按状态筛选"
            className={`${inputClass} w-36`}
          >
            <option value="">全部状态</option>
            {Object.entries(PLAN_STATUS).map(([value, meta]) => (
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
              <Th>套餐编码</Th>
              <Th>套餐名称</Th>
              <Th>价格</Th>
              <Th>有效天数</Th>
              <Th>状态</Th>
              <Th className="text-right">操作</Th>
            </Tr>
          </THead>
          <TBody>
            <TableMessage
              colSpan={6}
              loading={loading}
              error={error}
              empty={data.list.length === 0}
              emptyText="暂无套餐数据"
            />
            {!loading &&
              !error &&
              data.list.map((plan) => {
                const meta = statusMeta(PLAN_STATUS, plan.status);
                return (
                  <Tr key={plan.id}>
                    <Td className="font-mono text-xs text-slate-500">{plan.planCode}</Td>
                    <Td className="font-medium text-slate-900">{plan.name}</Td>
                    <Td className="font-medium text-slate-900">{formatCurrency(plan.price)}</Td>
                    <Td>{plan.validDays} 天</Td>
                    <Td>
                      <Badge tone={meta.tone} dot>
                        {meta.label}
                      </Badge>
                    </Td>
                    <Td className="text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(plan)}>
                          <Pencil className="size-3.5" aria-hidden="true" />
                          编辑
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                          onClick={() => {
                            setDeleteError(null);
                            setDeleting(plan);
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
        title={editing ? "编辑套餐" : "新增套餐"}
        description="套餐用于会员卡开通，停售套餐不可再开新卡。"
        footer={
          <>
            <Button variant="outline" onClick={closeModal} disabled={saving}>
              取消
            </Button>
            <Button type="submit" form="plan-form" loading={saving}>
              {editing ? "保存修改" : "确认新增"}
            </Button>
          </>
        }
      >
        <form id="plan-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
          {formError && <Alert>{formError}</Alert>}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="套餐编码" htmlFor="plan-code" required>
              <input
                id="plan-code"
                className={inputClass}
                value={form.planCode}
                onChange={(event) => setForm({ ...form, planCode: event.target.value })}
                placeholder="如 PLAN_MONTH"
              />
            </Field>
            <Field label="套餐名称" htmlFor="plan-name" required>
              <input
                id="plan-name"
                className={inputClass}
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="如 月卡"
              />
            </Field>
            <Field label="价格（元）" htmlFor="plan-price" required>
              <input
                id="plan-price"
                type="number"
                min="0"
                step="0.01"
                className={inputClass}
                value={form.price}
                onChange={(event) => setForm({ ...form, price: event.target.value })}
                placeholder="0.00"
              />
            </Field>
            <Field label="有效天数" htmlFor="plan-days" required>
              <input
                id="plan-days"
                type="number"
                min="1"
                step="1"
                className={inputClass}
                value={form.validDays}
                onChange={(event) => setForm({ ...form, validDays: event.target.value })}
              />
            </Field>
            <Field label="状态" htmlFor="plan-status" className="sm:col-span-2">
              <select
                id="plan-status"
                className={inputClass}
                value={form.status}
                onChange={(event) => setForm({ ...form, status: event.target.value as PlanStatus })}
              >
                {Object.entries(PLAN_STATUS).map(([value, meta]) => (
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
        title="删除套餐"
        description={
          deleting
            ? `确认删除套餐「${deleting.name}」（${deleting.planCode}）吗？已被会员卡使用的套餐不可删除。`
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
