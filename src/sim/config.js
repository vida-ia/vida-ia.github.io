                       
                         
                       
 

                            
                
                 
                         
                       
                  
                   
                        
                    
                   
                  
                     
                            
                                                                                                                            
                      
                                                                                                           
                      
     
                                                                                                                 
                                           
     
                          
                                                                                                                         
                    
                                                                                                                    
                   
     
                                                                                                                       
                                                                                                                                                                                                                                          
     
                                                                
                                                                                                                      
                   
                                                                                                                                                  
                      
                                                                                                                                           
                           
                                                                                                                                                                       
                      
                                                                                                                                                                                 
                    
                                                                                                                  
                    
                                                                                                                                                                                                                         
                               
                                                                                                                                                          
                   
                                                                                                                                         
                   
     
                                                                                                                                   
                                                                 
     
                    
                                                                                                                                                                                            
                   
                                                                                                                                                        
                     
                                                                                                                                      
                  
                                                                                                                                                                                                                                                    
                                             
                                                                                                                                         
                    
                                                                                                                                                                      
                  
                 
               
                              
                           
                     
                     
                        
                                                                                                                                                                                          
                    
 

/** A stranger is the first one met with fewer than `KIN` of its instructions alike, or the first of all if there is none. */
                                                                
export const KIN = 3 / 4;

                                                                                                                               

                                            

                                                                                                                                                                                                                                                                                                                                                              

const KINDS                        = {
  width: 'positive',
  height: 'positive',
  packetsPerTick: 'natural',
  packetEnergy: 'positive',
  cellCap: 'positive',
  founders: 'positive',
  founderEnergy: 'positive',
  basalCost: 'natural',
  moveCost: 'natural',
  eatCost: 'natural',
  attackCost: 'natural',
  reproduceBaseCost: 'natural',
  maxEat: 'positive',
  bite: 'positive',
  instructionsPerTurn: 'positive',
  byteMutationRate: 'rate',
  insertRate: 'rate',
  deleteRate: 'rate',
  duplicateRate: 'rate',
};

const RULES                                                             = {
  positive: { ok: (n) => Number.isSafeInteger(n) && n >= 1, text: 'an integer >= 1' },
  natural: { ok: (n) => Number.isSafeInteger(n) && n >= 0, text: 'an integer >= 0' },
  rate: { ok: (n) => n >= 0 && n <= 1, text: 'a number between 0 and 1' },
};

export function parseConfig(value         )            {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error('config must be a JSON object');
  }
  const input = value                           ;
  for (const key of Object.keys(input)) {
    if (!Object.hasOwn(KINDS, key)) throw new Error(`unknown config key: ${key}`);
  }
  const config = {}             ;
  for (const key of Object.keys(KINDS)             ) {
    if (!Object.hasOwn(input, key)) throw new Error(`missing config key: ${key}`);
    const field = input[key];
    const rule = RULES[KINDS[key]];
    if (typeof field !== 'number' || !rule.ok(field)) throw new Error(`${key} must be ${rule.text}`);
    config[key] = field;
  }
  if (config.founders > config.width * config.height) {
    throw new Error('founders must not exceed the number of cells');
  }
  return config;
}

export function withoutMutation(config           )            {
  return { ...config, byteMutationRate: 0, insertRate: 0, deleteRate: 0, duplicateRate: 0 };
}
