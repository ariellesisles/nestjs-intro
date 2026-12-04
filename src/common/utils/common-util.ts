export class CommonUtil {
  /**
   * Removes all trailing '/' characters from a string.
   * Uses a reverse linear scan instead of a regex to avoid
   * non-linear backtracking (SonarQube S8786).
   */

  static stripTrailingSlashes(value: string): string {
    let end = value.length;
    while (end > 0 && value[end - 1] === '/') {
      end--;
    }
    return value.slice(0, end);
  }
}
