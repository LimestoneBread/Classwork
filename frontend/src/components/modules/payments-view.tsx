"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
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
import { PAY_METHOD, statusMeta } from "@/lib/constants";
import { formatCurrency, formatDateTime, fromDatetimeLocalValue } from "@/lib/format";
import { getErrorMessage } from "@/lib/http";
import { cardService } from "@/services/card-service";
import { memberService } from "@/services/member-service";
import { paymentService } from "@/services/payment-service";
import type { PageResult } from "@/types/api";
import type { Member, MemberCard, PayMethod, Payment } from "@/types/domain";

interface PaymentForm {
  memberId: string;
  cardId: string;
  payMethod: PayMethod;
  amount: string;
  payTime: string;
}

const EMPTY_FORM: PaymentForm = { memberId: "", cardId: "", payMethod: "WECHAT", amount: "", payTime: "" };
const PAGE_SIZE = 10;

export function PaymentsView() {
  const [page, setPage] = useState(1);
  const [memberFilter, setMemberFilter] = useState("");
  const [appliedMember, setAppliedMember] = useState("");

  const [data, setData] = useState<PageResult<Payment>>({ list: [], total: 0, page: 1, size: PAGE_SIZE });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [members, setMembers] = useState<Member[]>([]);

  useEffect(() => {
    let cancelled = false;
    memberService
      .all()
      .then((list) => {
        if (!cancelled) setMembers(list);
      })
      .catch(() => {
        // 会员筛选选项加载失败不阻塞支付列表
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
      const result = await paymentService.page({
        memberId: appliedMember ? Number(appliedMember) : undefined,
        page,
        size: PAGE_SIZE,
      });
      setData(result);
    } catch (err) {
      setError(getErrorMessage(err, "加载支付记录失败"));
    } finally {
      setLoading(false);
    }
  }, [appliedMember, page]);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    setPage(1);
    setAppliedMember(memberFilter);
  };

  const resetSearch = () => {
    setMemberFilter("");
    setPage(1);
    setAppliedMember("");
  };

  // 新增支付弹窗
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<PaymentForm>(EMPTY_FORM);
  const [cards, setCards] = useState<MemberCard[]>([]);
  const [optionsError, setOptionsError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const memberCards = useMemo(
    () => cards.filter((card) => String(card.memberId) === form.memberId),
    [cards, form.memberId],
  );

  const loadOptions = async () => {
    setOptionsError(null);
    try {
      const [memberList, cardList] = await Promise.all([memberService.all(), cardService.all()]);
      setMembers(memberList);
      setCards(cardList);
    } catch (err) {
      setOptionsError(getErrorMessage(err, "加载会员 / 会员卡选项失败"));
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

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const memberId = Number(form.memberId);
    const cardId = Number(form.cardId);
    const amount = Number(form.amount);
    if (!memberId || !cardId) {
      setFormError("请选择会员与会员卡");
      return;
    }
    if (Number.isNaN(amount) || amount <= 0) {
      setFormError("支付金额必须大于 0");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      await paymentService.create({
        memberId,
        cardId,
        payMethod: form.payMethod,
        amount,
        payTime: form.payTime ? fromDatetimeLocalValue(form.payTime) : undefined,
      });
      setModalOpen(false);
      setPage(1);
      await load();
    } catch (err) {
      setFormError(getErrorMessage(err, "登记支付失败"));
    } finally {
      setSaving(false);
    }
  };

  const [deleting, setDeleting] = useState<Payment | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const handleDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    setDeleteError(null);
    try {
      await paymentService.remove(deleting.id);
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
        title="支付记录"
        description="支付（会员—会员卡）：记录办卡、续费等方式的支付方式与金额，所选会员卡必须属于所选会员。"
        actions={
          <Button onClick={openCreate}>
            <Plus className="size-4" aria-hidden="true" />
            登记支付
          </Button>
        }
      />

      <Card className="overflow-hidden">
        <form onSubmit={handleSearch} className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-5 py-4">
          <select
            value={memberFilter}
            onChange={(event) => setMemberFilter(event.target.value)}
            aria-label="按会员筛选"
            className={`${inputClass} w-56`}
          >
            <option value="">全部会员</option>
            {members.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name}（{member.phone}）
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
              <Th>支付单号</Th>
              <Th>会员</Th>
              <Th>会员卡</Th>
              <Th>支付方式</Th>
              <Th>支付金额</Th>
              <Th>支付时间</Th>
              <Th className="text-right">操作</Th>
            </Tr>
          </THead>
          <TBody>
            <TableMessage
              colSpan={7}
              loading={loading}
              error={error}
              empty={data.list.length === 0}
              emptyText="暂无支付记录"
            />
            {!loading &&
              !error &&
              data.list.map((payment) => {
                const meta = statusMeta(PAY_METHOD, payment.payMethod);
                return (
                  <Tr key={payment.id}>
                    <Td className="font-mono text-xs text-slate-500">P{String(payment.id).padStart(4, "0")}</Td>
                    <Td className="font-medium text-slate-900">{payment.memberName}</Td>
                    <Td className="font-mono text-xs text-slate-600">{payment.cardNo}</Td>
                    <Td>
                      <Badge tone={meta.tone}>{meta.label}</Badge>
                    </Td>
                    <Td className="font-medium text-slate-900">{formatCurrency(payment.amount)}</Td>
                    <Td className="text-slate-500">{formatDateTime(payment.payTime)}</Td>
                    <Td className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                        onClick={() => {
                          setDeleteError(null);
                          setDeleting(payment);
                        }}
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                        删除
                      </Button>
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
        title="登记支付"
        description="选择会员后仅展示该会员名下的会员卡，支付时间留空默认当前时间。"
        footer={
          <>
            <Button variant="outline" onClick={closeModal} disabled={saving}>
              取消
            </Button>
            <Button type="submit" form="payment-form" loading={saving}>
              确认登记
            </Button>
          </>
        }
      >
        <form id="payment-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
          {formError && <Alert>{formError}</Alert>}
          {optionsError && <Alert tone="warning">{optionsError}</Alert>}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="会员" htmlFor="payment-member" required>
              <select
                id="payment-member"
                className={inputClass}
                value={form.memberId}
                onChange={(event) => setForm({ ...form, memberId: event.target.value, cardId: "" })}
              >
                <option value="">请选择会员</option>
                {members.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name}（{member.phone}）
                  </option>
                ))}
              </select>
            </Field>
            <Field
              label="会员卡"
              htmlFor="payment-card"
              required
              hint={form.memberId && memberCards.length === 0 ? "该会员暂无会员卡，请先到「会员卡」开通" : undefined}
            >
              <select
                id="payment-card"
                className={inputClass}
                value={form.cardId}
                onChange={(event) => setForm({ ...form, cardId: event.target.value })}
                disabled={!form.memberId}
              >
                <option value="">{form.memberId ? "请选择会员卡" : "请先选择会员"}</option>
                {memberCards.map((card) => (
                  <option key={card.id} value={card.id}>
                    {card.cardNo} · {card.planName}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="支付方式" htmlFor="payment-method" required>
              <select
                id="payment-method"
                className={inputClass}
                value={form.payMethod}
                onChange={(event) => setForm({ ...form, payMethod: event.target.value as PayMethod })}
              >
                {Object.entries(PAY_METHOD).map(([value, meta]) => (
                  <option key={value} value={value}>
                    {meta.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="支付金额（元）" htmlFor="payment-amount" required>
              <input
                id="payment-amount"
                type="number"
                min="0.01"
                step="0.01"
                className={inputClass}
                value={form.amount}
                onChange={(event) => setForm({ ...form, amount: event.target.value })}
                placeholder="0.00"
              />
            </Field>
            <Field label="支付时间" htmlFor="payment-time" hint="留空默认当前时间" className="sm:col-span-2">
              <input
                id="payment-time"
                type="datetime-local"
                className={inputClass}
                value={form.payTime}
                onChange={(event) => setForm({ ...form, payTime: event.target.value })}
              />
            </Field>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={deleting !== null}
        title="删除支付记录"
        description={
          deleting
            ? `确认删除「${deleting.memberName}」的这笔支付记录（${formatCurrency(deleting.amount)}）吗？删除后将影响营收统计。`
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
