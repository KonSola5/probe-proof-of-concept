// Edit this file to trigger the TSServer commands.

type Item = string & {
  /** @deprecated Property used by ProbeJS plugin */ 
  _probeTypes?: ["item"]
};
type Tag<Prefix extends string = ""> = string & {
  /** @deprecated Property used by ProbeJS plugin */ 
  _probeTypes?: [`${Prefix}tag`]
};
type ItemOrTag = Item | Tag<"#">;

declare function test1(string: ItemOrTag, otherParam: number): void;
declare function test2(items: ItemOrTag, items2: ItemOrTag): void;

interface Newable {
  new (string: ItemOrTag): unknown;
}

declare const Newable: Newable;
declare let item: Item;
declare let string: "a" | "b" | "c"

test1("#tag", 2)
string = "a"
item = "item"

const myObject: {[key: string]: Item} = {
  one: "one",
  two: "two",
  three: "item"
}

declare function myFunction(callback: (item: Item) => void): void;
myFunction((item) => {
  if (item == "item") {
    
  }
})