export interface InterpreterOptions {
  timeout?: number;
}

export class Interpreter {
  constructor(context?: any, options?: InterpreterOptions);
  evaluate(code: string): any;
  evaluateNode(node: any): any;
}

