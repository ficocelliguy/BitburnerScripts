pub async fn main(ns: NS) {
  ns.ui.open_tail();
  ns.print("Hello World!");
  let target = String::from("n00dles");
  let weaken_time = ns.get_weaken_time(&target);
  let hack_bonus_time = weaken_time - ns.get_hack_time(&target);
  let grow_bonus_time = weaken_time - ns.get_grow_time(&target);

  while (true) {
    ns.run("hack.rs", 4, &target, hack_bonus_time);
    ns.run("grow.rs", 1, &target, grow_bonus_time);
    let result = ns.run("weak.rs", 1, &target);

    if result == 0 {
      break;
    }
  }
}