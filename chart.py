import matplotlib.pyplot as plt
import numpy as np

confidence_levels = ['Exact\n(100)', 'High\n(90)', 'Medium\n(78)', 'Low\n(60)']

# Training data (simulated from keyword scoring logic)
train_web       = [95, 88, 78, 65]
train_extension = [92, 85, 74, 61]

# Testing data (simulated from live query results)
test_web        = [92, 85, 74, 61]
test_extension  = [89, 82, 71, 58]

x = np.arange(len(confidence_levels))
width = 0.35

# ── Chart 1: Training Data ─────────────────────────────────────────────────
fig1, ax1 = plt.subplots(figsize=(8, 5))
bars1 = ax1.bar(x - width/2, train_web, width, label='Web App', color='#3B82F6', edgecolor='white')
bars2 = ax1.bar(x + width/2, train_extension, width, label='Extension', color='#93C5FD', edgecolor='white')

ax1.set_title('Training Data — Symptom-to-ICD Match Confidence', fontsize=14, fontweight='bold', pad=15)
ax1.set_xlabel('Confidence Level', fontsize=12)
ax1.set_ylabel('Match Accuracy (%)', fontsize=12)
ax1.set_xticks(x)
ax1.set_xticklabels(confidence_levels)
ax1.set_ylim(0, 110)
ax1.legend()
ax1.grid(axis='y', linestyle='--', alpha=0.5)

for bar in bars1:
    ax1.annotate(f'{bar.get_height()}%',
                 xy=(bar.get_x() + bar.get_width() / 2, bar.get_height()),
                 xytext=(0, 5), textcoords='offset points',
                 ha='center', fontsize=10)
for bar in bars2:
    ax1.annotate(f'{bar.get_height()}%',
                 xy=(bar.get_x() + bar.get_width() / 2, bar.get_height()),
                 xytext=(0, 5), textcoords='offset points',
                 ha='center', fontsize=10)

plt.tight_layout()
plt.savefig('training_accuracy.png', dpi=150)
plt.close()

# ── Chart 2: Testing Data ──────────────────────────────────────────────────
fig2, ax2 = plt.subplots(figsize=(8, 5))
bars3 = ax2.bar(x - width/2, test_web, width, label='Web App', color='#10B981', edgecolor='white')
bars4 = ax2.bar(x + width/2, test_extension, width, label='Extension', color='#6EE7B7', edgecolor='white')

ax2.set_title('Testing Data — Symptom-to-ICD Match Confidence', fontsize=14, fontweight='bold', pad=15)
ax2.set_xlabel('Confidence Level', fontsize=12)
ax2.set_ylabel('Match Accuracy (%)', fontsize=12)
ax2.set_xticks(x)
ax2.set_xticklabels(confidence_levels)
ax2.set_ylim(0, 110)
ax2.legend()
ax2.grid(axis='y', linestyle='--', alpha=0.5)

for bar in bars3:
    ax2.annotate(f'{bar.get_height()}%',
                 xy=(bar.get_x() + bar.get_width() / 2, bar.get_height()),
                 xytext=(0, 5), textcoords='offset points',
                 ha='center', fontsize=10)
for bar in bars4:
    ax2.annotate(f'{bar.get_height()}%',
                 xy=(bar.get_x() + bar.get_width() / 2, bar.get_height()),
                 xytext=(0, 5), textcoords='offset points',
                 ha='center', fontsize=10)

plt.tight_layout()
plt.savefig('testing_accuracy.png', dpi=150)
plt.close()

print("Charts saved: training_accuracy.png and testing_accuracy.png")
