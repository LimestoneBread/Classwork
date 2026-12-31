/** Mock 工具：模拟网络延迟，使 Mock 分支与真实请求的交互体验一致 */

export function delay(ms = 300): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
