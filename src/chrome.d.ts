/// <reference types="chrome"/>

declare namespace chrome {
  export interface StorageChange {
    oldValue?: any;
    newValue?: any;
  }
}