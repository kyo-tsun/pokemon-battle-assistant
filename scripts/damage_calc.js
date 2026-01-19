#!/usr/bin/env node

const { calculate, Generations, Pokemon, Move } = require('@smogon/calc');

const input = JSON.parse(process.argv[2]);

try {
  const gen = Generations.get(9);
  
  const attacker = new Pokemon(gen, input.attacker.pokemon, {
    nature: input.attacker.nature,
    evs: input.attacker.evs,
    item: input.attacker.item
  });
  
  const defender = new Pokemon(gen, input.defender.pokemon, {
    nature: input.defender.nature,
    evs: input.defender.evs
  });
  
  const move = new Move(gen, input.move);
  
  const result = calculate(gen, attacker, defender, move);
  
  const damage = result.damage;
  const damageRange = Array.isArray(damage) ? damage : [damage, damage];
  
  console.log(JSON.stringify({
    damage_range: damageRange,
    damage_percent: result.desc().match(/\(([^)]+)\)/)?.[1] || '',
    ko_chance: result.kochance().text,
    description: result.desc()
  }));
} catch (error) {
  console.error(JSON.stringify({
    status: 'error',
    message: error.message
  }));
  process.exit(1);
}
