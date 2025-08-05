// 사용자가 만든 풀 주소들
export const USER_CREATED_POOLS = [
  // Sepolia USDC-WETH 풀
  '0x6418EEC70f50913ff0d756B48d32Ce7C02b47C47',
  // DKP-USDC 풀
  '0xda2FF0aE93E71fbA6887AC9A29D6b9939CdeC4DA',
  // 여기에 추가 풀 주소들을 추가하세요
  // 예시:
  // '0x사용자가만든풀주소1',
  // '0x사용자가만든풀주소2',
];

// 풀 추가 함수
export const addUserPool = (poolAddress: string) => {
  if (!USER_CREATED_POOLS.includes(poolAddress)) {
    USER_CREATED_POOLS.push(poolAddress);
  }
};

// 풀 제거 함수
export const removeUserPool = (poolAddress: string) => {
  const index = USER_CREATED_POOLS.indexOf(poolAddress);
  if (index > -1) {
    USER_CREATED_POOLS.splice(index, 1);
  }
}; 