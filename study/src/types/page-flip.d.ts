declare module "page-flip" {
  export interface PageFlipEvent {
    data: number | string;
  }

  export class PageFlip {
    constructor(block: HTMLElement, settings: Record<string, number | string | boolean>);
    loadFromHTML(items: HTMLElement[] | NodeListOf<HTMLElement>): void;
    on(eventName: string, callback: (event: PageFlipEvent) => void): this;
    off(eventName: string): void;
    flipNext(corner?: "top" | "bottom"): void;
    flipPrev(corner?: "top" | "bottom"): void;
    destroy(): void;
  }
}
