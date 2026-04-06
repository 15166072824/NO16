import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
from scipy import stats
import warnings
warnings.filterwarnings('ignore')

plt.rcParams['font.sans-serif'] = ['SimHei', 'Microsoft YaHei', 'Arial Unicode MS']
plt.rcParams['axes.unicode_minus'] = False

def generate_data(n_samples=500):
    np.random.seed(42)
    data = pd.DataFrame()
    data['指标A'] = np.random.uniform(0, 1, n_samples)
    data['指标B'] = 0.7 * data['指标A'] + np.random.normal(0, 0.15, n_samples)
    data['指标B'] = np.clip(data['指标B'], 0, 1)
    
    groups = ['对照组', '实验组1', '实验组2']
    data['分组'] = np.random.choice(groups, n_samples)
    
    mask = data['分组'] == '实验组2'
    data.loc[mask, '指标A'] = 0.6 * data.loc[mask, '指标A'] + 0.2
    data.loc[mask, '指标B'] = 0.5 * data.loc[mask, '指标B'] + 0.3
    
    outlier_idx = np.random.choice(n_samples, int(n_samples * 0.05), replace=False)
    data.loc[outlier_idx, '指标A'] = np.random.uniform(-0.2, 1.2, len(outlier_idx))
    data.loc[outlier_idx, '指标B'] = np.random.uniform(-0.2, 1.2, len(outlier_idx))
    
    data.loc[np.random.choice(n_samples, int(n_samples * 0.02), replace=False), '指标A'] = np.nan
    data.loc[np.random.choice(n_samples, int(n_samples * 0.02), replace=False), '指标B'] = np.nan
    
    data['时间序列'] = range(n_samples)
    
    return data

def basic_statistics(data):
    print("=" * 60)
    print("基础统计分析")
    print("=" * 60)
    
    print("\n1. 描述性统计:")
    print(data[['指标A', '指标B']].describe())
    
    print("\n2. 缺失值统计:")
    print(data.isnull().sum())
    
    print("\n3. 异常值检测 (IQR方法):")
    for col in ['指标A', '指标B']:
        q1 = data[col].quantile(0.25)
        q3 = data[col].quantile(0.75)
        iqr = q3 - q1
        lower = q1 - 1.5 * iqr
        upper = q3 + 1.5 * iqr
        outliers = data[(data[col] < lower) | (data[col] > upper)][col].count()
        print(f"  {col}: {outliers} 个异常值")
    
    print("\n4. 分组统计:")
    group_stats = data.groupby('分组')[['指标A', '指标B']].agg(['mean', 'std'])
    print(group_stats)
    
    return group_stats

def correlation_analysis(data):
    print("\n" + "=" * 60)
    print("相关性分析")
    print("=" * 60)
    
    corr = data[['指标A', '指标B']].corr()
    print("\n1. 皮尔逊相关系数:")
    print(corr)
    
    print("\n2. 分组差异检验:")
    groups = data['分组'].unique()
    for col in ['指标A', '指标B']:
        print(f"\n  {col}:")
        for i, g1 in enumerate(groups):
            for g2 in groups[i+1:]:
                vals1 = data[data['分组'] == g1][col].dropna()
                vals2 = data[data['分组'] == g2][col].dropna()
                t_stat, p_val = stats.ttest_ind(vals1, vals2, equal_var=False)
                sig = "显著" if p_val < 0.05 else "不显著"
                print(f"    {g1} vs {g2}: t={t_stat:.3f}, p={p_val:.4f} ({sig})")
    
    return corr

def create_plots(data, corr, group_stats):
    fig = plt.figure(figsize=(16, 12), dpi=150)
    
    ax1 = plt.subplot(2, 2, 1)
    sns.histplot(data['指标A'].dropna(), bins=30, kde=True, alpha=0.6, color='#1f77b4', ax=ax1)
    sns.histplot(data['指标B'].dropna(), bins=30, kde=True, alpha=0.6, color='#ff7f0e', ax=ax1)
    ax1.set_title('指标分布直方图', fontsize=12, fontweight='bold')
    ax1.legend(['指标A', '指标B'])
    ax1.set_xlabel('数值')
    ax1.set_ylabel('频数')
    ax1.grid(True, alpha=0.3)
    
    ax2 = plt.subplot(2, 2, 2)
    sns.boxplot(x='分组', y='指标A', data=data, ax=ax2, color='#1f77b4')
    ax2.set_title('分组对比 - 指标A', fontsize=12, fontweight='bold')
    ax2.set_xlabel('分组')
    ax2.set_ylabel('指标A数值')
    ax2.grid(True, alpha=0.3, axis='y')
    
    ax3 = plt.subplot(2, 2, 3)
    sns.heatmap(corr, annot=True, cmap='coolwarm', vmin=-1, vmax=1, center=0,
                square=True, linewidths=1, cbar_kws={"shrink": 0.8}, ax=ax3)
    ax3.set_title('相关性热力图', fontsize=12, fontweight='bold')
    
    ax4 = plt.subplot(2, 2, 4)
    window = 20
    data['指标A平滑'] = data['指标A'].rolling(window=window).mean()
    data['指标B平滑'] = data['指标B'].rolling(window=window).mean()
    ax4.plot(data['时间序列'], data['指标A平滑'], color='#1f77b4', label='指标A', linewidth=2)
    ax4.plot(data['时间序列'], data['指标B平滑'], color='#ff7f0e', label='指标B', linewidth=2)
    ax4.set_title(f'时序变化趋势 (滑动窗口={window})', fontsize=12, fontweight='bold')
    ax4.set_xlabel('时间序列')
    ax4.set_ylabel('数值')
    ax4.legend()
    ax4.grid(True, alpha=0.3)
    
    plt.tight_layout()
    plt.savefig('数据分析结果.png', dpi=300, bbox_inches='tight')
    print("\n图表已保存为: 数据分析结果.png")
    plt.show()

def main():
    print("=" * 60)
    print("Python数据分析工具")
    print("=" * 60)
    
    data = generate_data()
    print(f"\n生成数据样本数: {len(data)}")
    
    group_stats = basic_statistics(data)
    corr = correlation_analysis(data)
    create_plots(data, corr, group_stats)
    
    print("\n" + "=" * 60)
    print("分析完成!")
    print("=" * 60)

if __name__ == "__main__":
    main()
