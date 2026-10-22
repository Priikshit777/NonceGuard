import csv
import numpy as np
import matplotlib.pyplot as plt
import os
import sys

def analyze_results(csv_path):
    if not os.path.exists(csv_path):
        print(f"Error: {csv_path} not found.")
        sys.exit(1)
        
    results = []
    with open(csv_path, 'r') as f:
        reader = csv.DictReader(f)
        for row in reader:
            results.append({
                'leaked_bits': int(row['leaked_bits']),
                'signature_count': int(row['signature_count']),
                'success': row['success'] == 'True',
                'runtime_seconds': float(row['runtime_seconds'])
            })
            
    bits_list = sorted(list(set([r['leaked_bits'] for r in results])))
    sigs_list = sorted(list(set([r['signature_count'] for r in results])))
    
    # 1. Success Rate Heatmap
    success_matrix = np.zeros((len(bits_list), len(sigs_list)))
    runtime_matrix = np.zeros((len(bits_list), len(sigs_list)))
    
    for i, b in enumerate(bits_list):
        for j, s in enumerate(sigs_list):
            subset = [r for r in results if r['leaked_bits'] == b and r['signature_count'] == s]
            if not subset:
                continue
            success_count = sum(1 for r in subset if r['success'])
            success_matrix[i, j] = success_count / len(subset)
            
            runtimes = [r['runtime_seconds'] for r in subset]
            runtime_matrix[i, j] = np.mean(runtimes)
            
    # Plot Success Heatmap
    fig, ax = plt.subplots(figsize=(8, 6))
    cax = ax.matshow(success_matrix, cmap='Blues', vmin=0, vmax=1)
    
    for i in range(len(bits_list)):
        for j in range(len(sigs_list)):
            ax.text(j, i, f"{success_matrix[i, j]*100:.0f}%", ha='center', va='center', color='black' if success_matrix[i,j] < 0.5 else 'white')
            
    fig.colorbar(cax, label='Success Rate')
    ax.set_xticks(range(len(sigs_list)))
    ax.set_yticks(range(len(bits_list)))
    ax.set_xticklabels(sigs_list)
    ax.set_yticklabels(bits_list)
    ax.set_xlabel('Number of Signatures')
    ax.set_ylabel('Leaked Bits (MSB)')
    ax.xaxis.set_ticks_position('bottom')
    plt.title('Empirical Success Rate: HNP + LLL (Phase 2A)')
    
    os.makedirs('plots', exist_ok=True)
    plt.savefig('plots/phase2a_success_heatmap.png', dpi=150)
    plt.close()
    
    # 2. Runtime Plot
    plt.figure(figsize=(8, 6))
    for i, b in enumerate(bits_list):
        y = runtime_matrix[i, :]
        plt.plot(sigs_list, y, marker='o', label=f"{b} bits")
        
    plt.xlabel('Number of Signatures')
    plt.ylabel('Average Runtime (seconds)')
    plt.title('Average LLL Execution Time (Phase 2A)')
    plt.legend(title='Leaked Bits')
    plt.grid(True, linestyle='--', alpha=0.7)
    
    plt.savefig('plots/phase2a_runtime.png', dpi=150)
    plt.close()
    
    print("[*] Generated plots/phase2a_success_heatmap.png")
    print("[*] Generated plots/phase2a_runtime.png")

if __name__ == '__main__':
    analyze_results('experiments/results/phase2a_full.csv')
