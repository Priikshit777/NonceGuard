import csv
import numpy as np
from collections import defaultdict

csv_path = 'experiments/results/phase2a_full.csv'
results = []
with open(csv_path, 'r') as f:
    for row in csv.DictReader(f):
        results.append({
            'bits': int(row['leaked_bits']),
            'sigs': int(row['signature_count']),
            'success': row['success'] == 'True',
            'runtime': float(row['runtime_seconds'])
        })

successes = sum(1 for r in results if r['success'])
print(f"Overall Success Rate: {successes}/250 ({successes/2.5}%)")

print("\nSuccess Rate by Leaked Bits:")
for b in sorted(set(r['bits'] for r in results)):
    sub = [r for r in results if r['bits'] == b]
    s = sum(1 for r in sub if r['success'])
    print(f"  {b} bits: {s}/{len(sub)}")

print("\nSuccess Rate by Signature Count:")
for sig in sorted(set(r['sigs'] for r in results)):
    sub = [r for r in results if r['sigs'] == sig]
    s = sum(1 for r in sub if r['success'])
    print(f"  {sig} sigs: {s}/{len(sub)}")
    
print("\nSuccess Matrix (bits x sigs):")
bits_list = sorted(set(r['bits'] for r in results))
sigs_list = sorted(set(r['sigs'] for r in results))

print(f"{'':>6} | " + " | ".join(f"{s:>4}" for s in sigs_list))
print("-" * 50)
for b in bits_list:
    row_strs = []
    for s in sigs_list:
        sub = [r for r in results if r['bits'] == b and r['sigs'] == s]
        suc = sum(1 for r in sub if r['success'])
        row_strs.append(f"{suc}/10")
    print(f"{b:>6} | " + " | ".join(row_strs))
    
runtimes = [r['runtime'] for r in results]
print(f"\nOverall Runtime: Mean={np.mean(runtimes):.3f}s, Median={np.median(runtimes):.3f}s")

for b in bits_list:
    for s in sigs_list:
        sub = [r for r in results if r['bits'] == b and r['sigs'] == s]
        rt = [r['runtime'] for r in sub]
        print(f"  Cell (bits={b}, sigs={s}): Mean={np.mean(rt):.3f}s, Median={np.median(rt):.3f}s")
