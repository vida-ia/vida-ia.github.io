/** Bytecode: 3 bytes per instruction (op, a, b). Any byte sequence is a valid program. */
                                

export const MAX_INSTRUCTIONS = 256;

export const OP = {
  NOP: 0,
  SET: 1,
  MOV: 2,
  ADD: 3,
  SUB: 4,
  JMP: 5,
  JZ: 6,
  JGT: 7,
  RAND: 8,
  ENERGY: 9,
  SENSE_FOOD: 10,
  SENSE_ORG: 11,
  MOVE: 12,
  EAT: 13,
  ATTACK: 14,
  REPRODUCE: 15,
}         ;

const register = (byte        ) => `r${byte % 8}`;
const signed = (byte        ) => (byte << 24) >> 24;
const jump = (byte        ) => (signed(byte) >= 0 ? `+${byte}` : `${signed(byte)}`);

const FORMATS                                       = [
  () => 'NOP',
  (a, b) => `SET ${register(a)} ${signed(b)}`,
  (a, b) => `MOV ${register(a)} ${register(b)}`,
  (a, b) => `ADD ${register(a)} ${register(b)}`,
  (a, b) => `SUB ${register(a)} ${register(b)}`,
  (_, b) => `JMP ${jump(b)}`,
  (a, b) => `JZ ${register(a)} ${jump(b)}`,
  (a, b) => `JGT ${register(a)} ${jump(b)}`,
  (a, b) => `RAND ${register(a)} ${b}`,
  (a) => `ENERGY ${register(a)}`,
  (a, b) => `SENSE_FOOD ${register(a)} ${register(b)}`,
  (a, b) => `SENSE_ORG ${register(a)} ${register(b)}`,
  (a) => `MOVE ${register(a)}`,
  () => 'EAT',
  (a) => `ATTACK ${register(a)}`,
  (a) => `REPRODUCE ${register(a)}`,
];

export function instructionCount(genome        )         {
  return genome.length / 3;
}

export function assemble(lines                                                            )         {
  return Uint8Array.from(lines.flatMap(([op, a = 0, b = 0]) => [op & 255, a & 255, b & 255]));
}

export function disassemble(genome        )         {
  return Array.from({ length: instructionCount(genome) }, (_, i) => {
    const at = i * 3;
    return `${i}: ${FORMATS[genome[at] % 16](genome[at + 1], genome[at + 2])}`;
  }).join('\n');
}

export function toHex(genome        )         {
  return Array.from(genome, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function fromHex(hex        )         {
  if (!/^([0-9a-f]{6})+$/i.test(hex)) {
    throw new Error('invalid genome: expected 6 hex digits per instruction');
  }
  if (hex.length > MAX_INSTRUCTIONS * 6) {
    throw new Error(`invalid genome: more than ${MAX_INSTRUCTIONS} instructions`);
  }
  return Uint8Array.from({ length: hex.length / 2 }, (_, i) => parseInt(hex.slice(i * 2, i * 2 + 2), 16));
}
