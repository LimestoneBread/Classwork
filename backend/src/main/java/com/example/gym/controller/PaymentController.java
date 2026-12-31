package com.example.gym.controller;

import com.example.gym.common.PageVO;
import com.example.gym.common.Result;
import com.example.gym.dto.PaymentSaveDTO;
import com.example.gym.service.PaymentService;
import com.example.gym.vo.PaymentVO;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping
    public Result<PaymentVO> create(@Valid @RequestBody PaymentSaveDTO dto) {
        return Result.success(paymentService.create(dto));
    }

    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        paymentService.delete(id);
        return Result.success();
    }

    @GetMapping("/{id}")
    public Result<PaymentVO> getById(@PathVariable Long id) {
        return Result.success(paymentService.getById(id));
    }

    @GetMapping
    public Result<PageVO<PaymentVO>> page(
            @RequestParam(required = false) Long memberId,
            @RequestParam(required = false) Long cardId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        return Result.success(paymentService.page(memberId, cardId, page, size));
    }
}
