import { OP } from './genome.js';
                                          
                                    

                      
                 
                        
             
 

                         
                   
                            
                                
 

                                                 

/** 0 is the own cell; 1 to 4 are north, east, south and west. */
export function direction(value        )         {
  return ((value % 5) + 5) % 5;
}

/** Runs until an action or the instruction limit. The caller applies and charges the action. */
export function runTurn(cpu     , senses        , rng     , maxInstructions        )                {
  const { genome, registers: r } = cpu;
  const count = genome.length / 3;
  for (let step = 0; step < maxInstructions; step++) {
    const at = cpu.pc * 3;
    const op = genome[at] % 16;
    const a = genome[at + 1] % 8;
    const raw = genome[at + 2];
    const b = raw % 8;
    const signed = (raw << 24) >> 24;
    let offset = 1;
    switch (op) {
      case OP.SET:
        r[a] = signed;
        break;
      case OP.MOV:
        r[a] = r[b];
        break;
      case OP.ADD:
        r[a] += r[b];
        break;
      case OP.SUB:
        r[a] -= r[b];
        break;
      case OP.JMP:
        offset = signed;
        break;
      case OP.JZ:
        if (r[a] === 0) offset = signed;
        break;
      case OP.JGT:
        if (r[a] > 0) offset = signed;
        break;
      case OP.RAND:
        r[a] = rng.below(Math.max(1, raw));
        break;
      case OP.ENERGY:
        r[a] = senses.energy();
        break;
      case OP.SENSE_FOOD:
        r[a] = senses.food(direction(r[b]));
        break;
      case OP.SENSE_ORG:
        r[a] = senses.organism(direction(r[b]));
        break;
    }
    cpu.pc = (((cpu.pc + offset) % count) + count) % count;
    if (op >= OP.MOVE) return { op, dir: op === OP.EAT ? 0 : direction(r[a]) };
  }
  return null;
}
