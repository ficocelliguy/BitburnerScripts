pub async fn main(ns: NS) {
  let target = ns.args[0];

  ns.weaken(format!("{target}")).await;
}