pub async fn main(ns: NS) {
  let target = ns.args[0];
  let additionalMsec = ns.args[1].as_f64();

  ns.hack(format!("{target}"), BasicHGWOptions {additional_msec: additionalMsec, stock: None, threads: None} ).await;
}