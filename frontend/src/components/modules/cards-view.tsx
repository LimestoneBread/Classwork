"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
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
import { CARD_STATUS, statusMeta } from "@/lib/constants";
import { addDays, formatDate, todayString } from "@/lib/format";
import { getErrorMessage } from "@/lib/http";
import { cardService } from "@/services/card-service";
import { memberService } from "@/services/member-service";
import { planService } from "@/services/plan-service";
import type { PageResult } from "@/types/api";
import type { CardStatus, Member, MemberCard, Plan } from "@/types/domain";

interface CardCreateForm {
  memberId: string;
  planId: string;
  cardNo: string;
  remainingCount: string;
  startDate: string;
}

interface CardEditForm {
  status: CardStatus;
  remainingCount: string;
  startDate: string;
  expireDate: string;
}

const EMPTY_CREATE: CardCreateForm = {
  memberId: "",
  planId: "",
  cardNo: "",
  remainingCount: "0",
  startDate: todayString(),
};
const EMPTY_EDIT: CardEditForm = { status: "ACTIVE", remainingCount: "0", startDate: "", expireDate: "" };
const PAGE_SIZE = 10;

export function CardsView() {
  const [page, setPage] = useState(1);
  const [keyword, setKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [applied, setApplied] = useState({ cardNo: "", status: "" });

  const [data, setData] = useState<PageResult<MemberCard>>({ list: [], total: 0, page: 1, size: PAGE_SIZE });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    await Promise.resolve();
    setLoading(true);
    setError(null);
    try {
      const result = await cardService.page({
        cardNo: applied.cardNo || undefined,
        status: applied.status || undefined,
        page,
        size: PAGE_SIZE,
      });
      setData(result);
    } catch (err) {
      setError(getErrorMessage(err, "加载会员卡列表失败"));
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
    setApplied({ cardNo: keyword.trim(), status: statusFilter });
  };

  const resetSearch = () => {
    setKeyword("");
    setStatusFilter("");
    setPage(1);
    setApplied({ cardNo: "", status: "" });
  };

  // 开卡弹窗所需的下拉选项
  const [members, setMembers] = useState<Member[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  useEffect(() => {
    let cancelled = false;
    Promise.all([memberService.all(), planService.all()])
      .then(([memberList, planList]) => {
        if (cancelled) return;
        setMembers(memberList);
        setPlans(planList);
      })
      .catch(() => {
        // 下拉选项加载失败不阻塞列表展示，打开弹窗提交时会给出错误提示
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const activePlans = useMemo(() => plans.filter((plan) => plan.status === "ACTIVE"), [plans]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<MemberCard | null>(null);
  const [createForm, setCreateForm] = useState<CardCreateForm>(EMPTY_CREATE);
  const [editForm, setEditForm] = useState<CardEditForm>(EMPTY_EDIT);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const selectedPlan = useMemo(
    () => activePlans.find((plan) => String(plan.id) === createForm.planId),
    [activePlans, createForm.planId],
  );
  const previewExpireDate =
    selectedPlan && createForm.startDate ? addDays(createForm.startDate, selectedPlan.validDays) : "";

  const openCreate = () => {
    setEditing(null);
    setCreateForm({ ...EMPTY_CREATE, startDate: todayString() });
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (card: MemberCard) => {
    setEditing(card);
    setEditForm({
      status: card.status,
      remainingCount: String(card.remainingCount),
      startDate: card.startDate,
      expireDate: card.expireDate,
    });
    setFormError(null);
    setModalOpen(true);
  };

  const closeModal = () => {
    if (!saving) setModalOpen(false);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);

    if (editing) {
      const remainingCount = Number(editForm.remainingCount);
      if (!Number.isInteger(remainingCount) || remainingCount < 0) {
        setFormError("剩余次数必须为不小于 0 的整数");
        return;
      }
      if (!editForm.startDate || !editForm.expireDate) {
        setFormError("请选择生效日期与到期日期");
        return;
      }
      if (editForm.expireDate < editForm.startDate) {
        setFormError("到期日期不能早于生效日期");
        return;
      }
      setSaving(true);
      try {
        await cardService.update(editing.id, {
          status: editForm.status,
          remainingCount,
          startDate: editForm.startDate,
          expireDate: editForm.expireDate,
        });
        setModalOpen(false);
        await load();
      } catch (err) {
        setFormError(getErrorMessage(err, "保存失败"));
      } finally {
        setSaving(false);
      }
      return;
    }

    const memberId = Number(createForm.memberId);
    const planId = Number(createForm.planId);
    const remainingCount = Number(createForm.remainingCount || "0");
    if (!memberId || !planId) {
      setFormError("请选择会员与套餐");
      return;
    }
    if (!Number.isInteger(remainingCount) || remainingCount < 0) {
      setFormError("剩余次数必须为不小于 0 的整数");
      return;
    }
    setSaving(true);
    try {
      await cardService.create({
        memberId,
        planId,
        cardNo: createForm.cardNo.trim() || undefined,
        remainingCount,
        startDate: createForm.startDate || undefined,
      });
      setModalOpen(false);
      setPage(1);
      await load();
    } catch (err) {
      setFormError(getErrorMessage(err, "开卡失败"));
    } finally {
      setSaving(false);
    }
  };

  const [deleting, setDeleting] = useState<MemberCard | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const handleDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    setDeleteError(null);
    try {
      await cardService.remove(deleting.id);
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
        title="会员卡"
        description="开卡（开通）：选择会员与套餐即自动生成卡号并按套餐有效天数计算到期日；支持修改卡状态、剩余次数与有效期。"
        actions={
          <Button onClick={openCreate}>
            <Plus className="size-4" aria-hidden="true" />
            开通会员卡
          </Button>
        }
      />

      <Card className="overflow-hidden">
        <form onSubmit={handleSearch} className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-5 py-4">
          <input
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="按卡号搜索"
            aria-label="按卡号搜索"
            className={`${inputClass} w-52`}
          />
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="按卡状态筛选"
            className={`${inputClass} w-36`}
          >
            <option value="">全部状态</option>
            {Object.entries(CARD_STATUS).map(([value, meta]) => (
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
              <Th>卡号</Th>
              <Th>持卡会员</Th>
              <Th>套餐</Th>
              <Th>剩余次数</Th>
              <Th>生效日期</Th>
              <Th>到期日期</Th>
              <Th>卡状态</Th>
              <Th className="text-right">操作</Th>
            </Tr>
          </THead>
          <TBody>
            <TableMessage
              colSpan={8}
              loading={loading}
              error={error}
              empty={data.list.length === 0}
              emptyText="暂无会员卡数据"
            />
            {!loading &&
              !error &&
              data.list.map((card) => {
                const meta = statusMeta(CARD_STATUS, card.status);
                return (
                  <Tr key={card.id}>
                    <Td className="font-mono text-xs text-slate-700">{card.cardNo}</Td>
                    <Td className="font-medium text-slate-900">{card.memberName}</Td>
                    <Td>{card.planName}</Td>
                    <Td>{card.remainingCount}</Td>
                    <Td className="text-slate-500">{formatDate(card.startDate)}</Td>
                    <Td className="text-slate-500">{formatDate(card.expireDate)}</Td>
                    <Td>
                      <Badge tone={meta.tone} dot>
                        {meta.label}
                      </Badge>
                    </Td>
                    <Td className="text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(card)}>
                          <Pencil className="size-3.5" aria-hidden="true" />
                          编辑
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                          onClick={() => {
                            setDeleteError(null);
                            setDeleting(card);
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
        title={editing ? "编辑会员卡" : "开通会员卡"}
        description={editing ? "调整卡状态、剩余次数与有效期。" : "选择会员与套餐后，到期日将按套餐有效天数自动计算。"}
        footer={
          <>
            <Button variant="outline" onClick={closeModal} disabled={saving}>
              取消
            </Button>
            <Button type="submit" form="card-form" loading={saving}>
              {editing ? "保存修改" : "确认开卡"}
            </Button>
          </>
        }
      >
        <form id="card-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
          {formError && <Alert>{formError}</Alert>}
          {editing ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-slate-50 px-4 py-3 text-sm sm:col-span-2">
                <p className="font-medium text-slate-800">{editing.cardNo}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {editing.memberName} · {editing.planName}
                </p>
              </div>
              <Field label="卡状态" htmlFor="card-status">
                <select
                  id="card-status"
                  className={inputClass}
                  value={editForm.status}
                  onChange={(event) => setEditForm({ ...editForm, status: event.target.value as CardStatus })}
                >
                  {Object.entries(CARD_STATUS).map(([value, meta]) => (
                    <option key={value} value={value}>
                      {meta.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="剩余次数" htmlFor="card-remaining">
                <input
                  id="card-remaining"
                  type="number"
                  min="0"
                  step="1"
                  className={inputClass}
                  value={editForm.remainingCount}
                  onChange={(event) => setEditForm({ ...editForm, remainingCount: event.target.value })}
                />
              </Field>
              <Field label="生效日期" htmlFor="card-start-edit" required>
                <input
                  id="card-start-edit"
                  type="date"
                  className={inputClass}
                  value={editForm.startDate}
                  onChange={(event) => setEditForm({ ...editForm, startDate: event.target.value })}
                />
              </Field>
              <Field label="到期日期" htmlFor="card-expire-edit" required>
                <input
                  id="card-expire-edit"
                  type="date"
                  className={inputClass}
                  value={editForm.expireDate}
                  onChange={(event) => setEditForm({ ...editForm, expireDate: event.target.value })}
                />
              </Field>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="持卡会员" htmlFor="card-member" required>
                <select
                  id="card-member"
                  className={inputClass}
                  value={createForm.memberId}
                  onChange={(event) => setCreateForm({ ...createForm, memberId: event.target.value })}
                >
                  <option value="">请选择会员</option>
                  {members.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name}（{member.phone}）
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="套餐" htmlFor="card-plan" required>
                <select
                  id="card-plan"
                  className={inputClass}
                  value={createForm.planId}
                  onChange={(event) => setCreateForm({ ...createForm, planId: event.target.value })}
                >
                  <option value="">请选择套餐</option>
                  {activePlans.map((plan) => (
                    <option key={plan.id} value={plan.id}>
                      {plan.name} · ¥{plan.price} / {plan.validDays} 天
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="卡号" htmlFor="card-no" hint="留空则由系统自动生成">
                <input
                  id="card-no"
                  className={inputClass}
                  value={createForm.cardNo}
                  onChange={(event) => setCreateForm({ ...createForm, cardNo: event.target.value })}
                  placeholder="可选，如 C20261231001"
                />
              </Field>
              <Field label="剩余次数" htmlFor="card-remaining-create" hint="期限卡可填 0，次卡填可用次数">
                <input
                  id="card-remaining-create"
                  type="number"
                  min="0"
                  step="1"
                  className={inputClass}
                  value={createForm.remainingCount}
                  onChange={(event) => setCreateForm({ ...createForm, remainingCount: event.target.value })}
                />
              </Field>
              <Field
                label="生效日期"
                htmlFor="card-start"
                hint={previewExpireDate ? `预计到期日期：${previewExpireDate}` : "默认当天生效"}
              >
                <input
                  id="card-start"
                  type="date"
                  className={inputClass}
                  value={createForm.startDate}
                  onChange={(event) => setCreateForm({ ...createForm, startDate: event.target.value })}
                />
              </Field>
            </div>
          )}
        </form>
      </Modal>

      <ConfirmDialog
        open={deleting !== null}
        title="删除会员卡"
        description={
          deleting
            ? `确认删除会员卡「${deleting.cardNo}」（${deleting.memberName}）吗？存在支付或签到记录的会员卡不可删除。`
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
