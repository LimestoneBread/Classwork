"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { DoorOpen, Plus, Trash2 } from "lucide-react";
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
import { formatDateTime } from "@/lib/format";
import { getErrorMessage } from "@/lib/http";
import { cardService } from "@/services/card-service";
import { checkinService } from "@/services/checkin-service";
import { memberService } from "@/services/member-service";
import type { PageResult } from "@/types/api";
import type { Checkin, Member, MemberCard } from "@/types/domain";

interface CheckinForm {
  memberId: string;
  cardId: string;
}

const EMPTY_FORM: CheckinForm = { memberId: "", cardId: "" };
const PAGE_SIZE = 10;

export function CheckinsView() {
  const [page, setPage] = useState(1);
  const [memberFilter, setMemberFilter] = useState("");
  const [appliedMember, setAppliedMember] = useState("");

  const [data, setData] = useState<PageResult<Checkin>>({ list: [], total: 0, page: 1, size: PAGE_SIZE });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [checkingOutId, setCheckingOutId] = useState<number | null>(null);
  const [members, setMembers] = useState<Member[]>([]);

  useEffect(() => {
    let cancelled = false;
    memberService
      .all()
      .then((list) => {
        if (!cancelled) setMembers(list);
      })
      .catch(() => {
        // 会员筛选选项加载失败不阻塞签到列表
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
      const result = await checkinService.page({
        memberId: appliedMember ? Number(appliedMember) : undefined,
        page,
        size: PAGE_SIZE,
      });
      setData(result);
    } catch (err) {
      setError(getErrorMessage(err, "加载签到记录失败"));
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

  // 新增签到弹窗
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<CheckinForm>(EMPTY_FORM);
  const [cards, setCards] = useState<MemberCard[]>([]);
  const [optionsError, setOptionsError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const activeCards = useMemo(
    () =>
      cards.filter(
        (card) => String(card.memberId) === form.memberId && card.status === "ACTIVE",
      ),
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
    if (!memberId || !cardId) {
      setFormError("请选择会员与会员卡");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      await checkinService.create({ memberId, cardId });
      setModalOpen(false);
      setPage(1);
      await load();
    } catch (err) {
      setFormError(getErrorMessage(err, "签到失败"));
    } finally {
      setSaving(false);
    }
  };

  const handleCheckout = async (id: number) => {
    setCheckingOutId(id);
    setActionError(null);
    try {
      await checkinService.checkout(id);
      await load();
    } catch (err) {
      setActionError(getErrorMessage(err, "签退失败"));
    } finally {
      setCheckingOutId(null);
    }
  };

  const [deleting, setDeleting] = useState<Checkin | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const handleDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    setDeleteError(null);
    try {
      await checkinService.remove(deleting.id);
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
        title="签到记录"
        description="入场签到与签退流水；仅有效状态的会员卡可为对应会员办理签到，签退后记录签退时间。"
        actions={
          <Button onClick={openCreate}>
            <Plus className="size-4" aria-hidden="true" />
            新增签到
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

        {actionError && (
          <div className="px-5 pt-4">
            <Alert>{actionError}</Alert>
          </div>
        )}

        <Table>
          <THead>
            <Tr>
              <Th>记录号</Th>
              <Th>会员</Th>
              <Th>会员卡</Th>
              <Th>签到时间</Th>
              <Th>签退时间</Th>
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
              emptyText="暂无签到记录"
            />
            {!loading &&
              !error &&
              data.list.map((checkin) => (
                <Tr key={checkin.id}>
                  <Td className="font-mono text-xs text-slate-500">K{String(checkin.id).padStart(4, "0")}</Td>
                  <Td className="font-medium text-slate-900">{checkin.memberName}</Td>
                  <Td className="font-mono text-xs text-slate-600">{checkin.cardNo}</Td>
                  <Td className="text-slate-600">{formatDateTime(checkin.checkinTime)}</Td>
                  <Td className="text-slate-600">{checkin.checkoutTime ? formatDateTime(checkin.checkoutTime) : "—"}</Td>
                  <Td>
                    {checkin.checkoutTime ? (
                      <Badge tone="neutral">已签退</Badge>
                    ) : (
                      <Badge tone="success" dot>
                        进行中
                      </Badge>
                    )}
                  </Td>
                  <Td className="text-right">
                    <div className="inline-flex items-center gap-1">
                      {!checkin.checkoutTime && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-emerald-700 hover:bg-emerald-50"
                          loading={checkingOutId === checkin.id}
                          onClick={() => void handleCheckout(checkin.id)}
                        >
                          <DoorOpen className="size-3.5" aria-hidden="true" />
                          签退
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                        onClick={() => {
                          setDeleteError(null);
                          setDeleting(checkin);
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
        title="新增签到"
        description="选择会员后仅展示该会员名下处于「有效」状态的会员卡。"
        footer={
          <>
            <Button variant="outline" onClick={closeModal} disabled={saving}>
              取消
            </Button>
            <Button type="submit" form="checkin-form" loading={saving}>
              确认签到
            </Button>
          </>
        }
      >
        <form id="checkin-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
          {formError && <Alert>{formError}</Alert>}
          {optionsError && <Alert tone="warning">{optionsError}</Alert>}
          <Field label="会员" htmlFor="checkin-member" required>
            <select
              id="checkin-member"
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
            htmlFor="checkin-card"
            required
            hint={form.memberId && activeCards.length === 0 ? "该会员暂无有效会员卡，无法签到" : undefined}
          >
            <select
              id="checkin-card"
              className={inputClass}
              value={form.cardId}
              onChange={(event) => setForm({ ...form, cardId: event.target.value })}
              disabled={!form.memberId}
            >
              <option value="">{form.memberId ? "请选择会员卡" : "请先选择会员"}</option>
              {activeCards.map((card) => (
                <option key={card.id} value={card.id}>
                  {card.cardNo} · {card.planName} · 剩余 {card.remainingCount} 次
                </option>
              ))}
            </select>
          </Field>
        </form>
      </Modal>

      <ConfirmDialog
        open={deleting !== null}
        title="删除签到记录"
        description={
          deleting
            ? `确认删除「${deleting.memberName}」在 ${formatDateTime(deleting.checkinTime)} 的签到记录吗？`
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
