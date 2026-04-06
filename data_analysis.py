import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
from datetime import datetime, timedelta

# 设置中文显示
plt.rcParams['font.sans-serif'] = ['SimHei']  # 用来正常显示中文标签
plt.rcParams['axes.unicode_minus'] = False  # 用来正常显示负号

class DataAnalyzer:
    def __init__(self, n_samples=1000, n_groups=4, anomaly_ratio=0.02):
        """
        初始化数据生成器
        :param n_samples: 样本数量
        :param n_groups: 分组数量
        :param anomaly_ratio: 异常数据比例
        """
        self.n_samples = n_samples
        self.n_groups = n_groups
        self.anomaly_ratio = anomaly_ratio
        self.data = None
        self.groups = None
        
    def generate_data(self):
        """
        生成模拟数据
        """
        # 生成基础数据
        np.random.seed(42)  # 固定随机种子，保证结果可复现
        
        # 生成两个相关的指标，使用多元正态分布
        mean = [0.5, 0.5]
        cov = [[0.05, 0.03], [0.03, 0.05]]  # 协方差矩阵，确保相关性
        data = np.random.multivariate_normal(mean, cov, self.n_samples)
        
        # 确保数据在0-1之间
        data = np.clip(data, 0, 1)
        
        # 生成分组标签
        groups = np.random.randint(0, self.n_groups, self.n_samples)
        
        # 为不同组添加不同的偏移，使组间有差异
        for i in range(self.n_groups):
            group_mask = groups == i
            data[group_mask, 0] += np.random.uniform(-0.1, 0.1)
            data[group_mask, 1] += np.random.uniform(-0.1, 0.1)
        
        # 确保数据仍然在0-1之间
        data = np.clip(data, 0, 1)
        
        # 生成异常数据
        n_anomalies = int(self.n_samples * self.anomaly_ratio)
        anomaly_indices = np.random.choice(self.n_samples, n_anomalies, replace=False)
        
        # 异常数据设置为0或1的极端值
        data[anomaly_indices, 0] = np.random.choice([0, 1], n_anomalies)
        data[anomaly_indices, 1] = np.random.choice([0, 1], n_anomalies)
        
        # 生成时序数据
        start_date = datetime.now()
        dates = [start_date + timedelta(minutes=i) for i in range(self.n_samples)]
        
        # 构建DataFrame
        self.data = pd.DataFrame({
            '时间': dates,
            '指标1': data[:, 0],
            '指标2': data[:, 1],
            '分组': groups
        })
        
        # 为分组添加标签
        self.data['分组'] = self.data['分组'].map(lambda x: f'组{x+1}')
        
        return self.data
    
    def basic_statistics(self):
        """
        基础统计分析
        """
        if self.data is None:
            self.generate_data()
        
        print("=== 基础统计分析 ===")
        print("\n1. 描述性统计：")
        print(self.data[['指标1', '指标2']].describe())
        
        print("\n2. 缺失值检查：")
        print(self.data.isnull().sum())
        
        print("\n3. 异常值检测（基于IQR方法）：")
        for col in ['指标1', '指标2']:
            Q1 = self.data[col].quantile(0.25)
            Q3 = self.data[col].quantile(0.75)
            IQR = Q3 - Q1
            lower_bound = Q1 - 1.5 * IQR
            upper_bound = Q3 + 1.5 * IQR
            outliers = self.data[(self.data[col] < lower_bound) | (self.data[col] > upper_bound)]
            print(f"{col}异常值数量: {len(outliers)}")
        
        print("\n4. 分组统计：")
        print(self.data.groupby('分组')[['指标1', '指标2']].mean())
    
    def correlation_analysis(self):
        """
        相关性分析
        """
        if self.data is None:
            self.generate_data()
        
        print("\n=== 相关性分析 ===")
        print("\n1. 整体相关性：")
        corr_matrix = self.data[['指标1', '指标2']].corr()
        print(corr_matrix)
        
        print("\n2. 分组相关性：")
        for group in self.data['分组'].unique():
            group_data = self.data[self.data['分组'] == group]
            group_corr = group_data[['指标1', '指标2']].corr()
            print(f"\n{group}相关性：")
            print(group_corr)
    
    def visualize(self, save_path='analysis_plots.png'):
        """
        数据可视化
        :param save_path: 图片保存路径
        """
        if self.data is None:
            self.generate_data()
        
        # 创建4子图
        fig, axes = plt.subplots(2, 2, figsize=(16, 12), dpi=150)
        fig.suptitle('数据综合分析', fontsize=20)
        
        # 1. 数据分布
        ax1 = axes[0, 0]
        sns.histplot(data=self.data, x='指标1', y='指标2', ax=ax1, cmap='viridis')
        ax1.set_title('数据分布')
        ax1.set_xlabel('指标1')
        ax1.set_ylabel('指标2')
        
        # 2. 分组对比
        ax2 = axes[0, 1]
        sns.boxplot(data=self.data, x='分组', y='指标1', ax=ax2, color='skyblue', position=0, width=0.4)
        sns.boxplot(data=self.data, x='分组', y='指标2', ax=ax2, color='lightgreen', position=1, width=0.4)
        ax2.set_title('分组对比')
        ax2.set_xlabel('分组')
        ax2.set_ylabel('值')
        ax2.legend(['指标1', '指标2'])
        
        # 3. 相关性热力图
        ax3 = axes[1, 0]
        corr_matrix = self.data[['指标1', '指标2']].corr()
        sns.heatmap(corr_matrix, annot=True, cmap='coolwarm', ax=ax3)
        ax3.set_title('相关性热力图')
        
        # 4. 时序变化趋势
        ax4 = axes[1, 1]
        # 按分组绘制时序图
        for group in self.data['分组'].unique():
            group_data = self.data[self.data['分组'] == group]
            ax4.plot(group_data['时间'], group_data['指标1'], label=f'{group}指标1', alpha=0.6)
            ax4.plot(group_data['时间'], group_data['指标2'], label=f'{group}指标2', alpha=0.6, linestyle='--')
        ax4.set_title('时序变化趋势')
        ax4.set_xlabel('时间')
        ax4.set_ylabel('值')
        ax4.tick_params(axis='x', rotation=45)
        ax4.legend(bbox_to_anchor=(1.05, 1), loc='upper left')
        
        # 调整布局
        plt.tight_layout(rect=[0, 0, 1, 0.95])
        
        # 保存图片
        plt.savefig(save_path, dpi=150, bbox_inches='tight')
        print(f"\n可视化结果已保存至：{save_path}")
        
        # 显示图片
        plt.show()

if __name__ == "__main__":
    # 创建分析器实例
    analyzer = DataAnalyzer(n_samples=1000, n_groups=4, anomaly_ratio=0.02)
    
    # 生成数据
    print("正在生成模拟数据...")
    data = analyzer.generate_data()
    print(f"生成数据完成，共{len(data)}条记录")
    print("\n前5条数据预览：")
    print(data.head())
    
    # 基础统计分析
    analyzer.basic_statistics()
    
    # 相关性分析
    analyzer.correlation_analysis()
    
    # 可视化
    analyzer.visualize()
