import type { TopicDef } from '../../types'

const r = String.raw

export const gocVoiDuongTron: TopicDef = {
  slug: 'goc-voi-duong-tron',
  title: 'Góc nội tiếp, tứ giác nội tiếp, đường tròn ngoại tiếp và nội tiếp, đa giác đều',
  skills: [
    {
      slug: 'goc-noi-tiep',
      title: 'Tính góc nội tiếp và góc ở tâm cùng chắn một cung',
      description: r`Góc nội tiếp bằng nửa số đo cung bị chắn; góc ở tâm gấp đôi góc nội tiếp cùng chắn một cung.`,
      examplePattern: r`Trong đường tròn $(O)$, góc nội tiếp $\widehat{ACB}$ chắn cung $AB$ có số đo $100^\circ$. Tính $\widehat{ACB}$ và $\widehat{AOB}$.`,
      errors: [
        {
          slug: 'bang-so-do-cung',
          label: 'Cho góc nội tiếp bằng số đo cung bị chắn',
          wrongExample: r`$\widehat{ACB} = 100^\circ$`,
          tip: r`Góc nội tiếp bằng nửa số đo cung bị chắn: $\widehat{ACB} = 50^\circ$; góc ở tâm $\widehat{AOB}$ mới bằng $100^\circ$.`,
        },
        {
          slug: 'dao-quan-he',
          label: 'Đảo quan hệ giữa góc ở tâm và góc nội tiếp',
          wrongExample: r`$\widehat{AOB} = \frac{1}{2}\widehat{ACB}$`,
          tip: r`Góc ở tâm gấp đôi góc nội tiếp cùng chắn một cung: $\widehat{AOB} = 2\widehat{ACB}$.`,
        },
      ],
    },
    {
      slug: 'he-qua-goc-noi-tiep',
      title: 'Dùng hệ quả của góc nội tiếp',
      description: r`Các góc nội tiếp cùng chắn một cung thì bằng nhau; góc nội tiếp chắn nửa đường tròn là góc vuông.`,
      examplePattern: r`$AB$ là đường kính của $(O)$, $C$ là một điểm trên đường tròn, $\widehat{ABC} = 35^\circ$. Tính $\widehat{BAC}$.`,
      errors: [
        {
          slug: 'khong-nhan-ra-goc-vuong',
          label: 'Không nhận ra góc nội tiếp chắn nửa đường tròn là góc vuông',
          wrongExample: r`Thiếu dữ kiện nên không tính được $\widehat{BAC}$`,
          tip: r`$\widehat{ACB}$ chắn nửa đường tròn nên bằng $90^\circ$; do đó $\widehat{BAC} = 90^\circ - 35^\circ = 55^\circ$.`,
        },
        {
          slug: 'khac-cung-van-bang',
          label: 'Cho hai góc nội tiếp bất kì bằng nhau',
          wrongExample: r`$\widehat{ACB} = \widehat{ADC}$ vì đều là góc nội tiếp`,
          tip: r`Chỉ các góc nội tiếp cùng chắn một cung mới bằng nhau; xác định cung bị chắn của từng góc trước.`,
        },
      ],
    },
    {
      slug: 'tu-giac-noi-tiep',
      title: 'Tính góc của tứ giác nội tiếp',
      description: r`Trong tứ giác nội tiếp, tổng hai góc đối bằng $180^\circ$.`,
      examplePattern: r`Tứ giác $ABCD$ nội tiếp đường tròn có $\widehat{A} = 75^\circ$, $\widehat{B} = 110^\circ$. Tính $\widehat{C}$ và $\widehat{D}$.`,
      errors: [
        {
          slug: 'goc-ke-bu-nhau',
          label: 'Cho hai góc kề nhau bù nhau',
          wrongExample: r`$\widehat{C} = 180^\circ - \widehat{B} = 70^\circ$`,
          tip: r`Chỉ hai góc đối bù nhau: $\widehat{C} = 180^\circ - \widehat{A} = 105^\circ$, $\widehat{D} = 180^\circ - \widehat{B} = 70^\circ$.`,
        },
        {
          slug: 'goc-doi-bang-nhau',
          label: 'Cho hai góc đối bằng nhau',
          wrongExample: r`$\widehat{C} = \widehat{A} = 75^\circ$`,
          tip: r`Hai góc đối của tứ giác nội tiếp có tổng $180^\circ$, không phải bằng nhau.`,
        },
      ],
    },
    {
      slug: 'chung-minh-noi-tiep',
      title: 'Chứng minh một tứ giác nội tiếp đường tròn',
      description: r`Chứng minh tổng hai góc đối bằng $180^\circ$ (ví dụ hai góc vuông đối nhau), hoặc chỉ ra bốn đỉnh cách đều một điểm.`,
      examplePattern: r`Tam giác $ABC$ có hai đường cao $BD$ và $CE$ cắt nhau tại $H$. Chứng minh tứ giác $ADHE$ nội tiếp.`,
      errors: [
        {
          slug: 'dung-hai-goc-ke',
          label: 'Dùng tổng hai góc kề thay vì hai góc đối',
          wrongExample: r`$\widehat{ADH} + \widehat{DHE} = 180^\circ$ nên $ADHE$ nội tiếp`,
          tip: r`Trong tứ giác $ADHE$, hai góc đối là $\widehat{ADH}$ và $\widehat{AEH}$: $90^\circ + 90^\circ = 180^\circ$.`,
        },
        {
          slug: 'ket-luan-tu-hinh-ve',
          label: 'Kết luận nội tiếp vì nhìn hình thấy bốn điểm trên một đường tròn',
          wrongExample: r`Nhìn hình thấy $A$, $D$, $H$, $E$ cùng nằm trên một đường tròn`,
          tip: r`Phải chứng minh bằng dấu hiệu: nêu rõ $\widehat{ADH} = \widehat{AEH} = 90^\circ$ vì $BD$, $CE$ là đường cao.`,
        },
      ],
    },
    {
      slug: 'duong-tron-ngoai-tiep-tam-giac',
      title: 'Xác định tâm và bán kính đường tròn ngoại tiếp tam giác',
      description: r`Tâm đường tròn ngoại tiếp là giao điểm ba đường trung trực; với tam giác vuông, tâm là trung điểm cạnh huyền và bán kính bằng nửa cạnh huyền.`,
      examplePattern: r`Tính bán kính đường tròn ngoại tiếp tam giác $ABC$ vuông tại $A$ có $AB = 6$ cm, $AC = 8$ cm.`,
      errors: [
        {
          slug: 'nham-tam-noi-ngoai',
          label: 'Nhầm tâm đường tròn ngoại tiếp với tâm đường tròn nội tiếp',
          wrongExample: r`Tâm đường tròn ngoại tiếp $\triangle ABC$ là giao điểm ba đường phân giác`,
          tip: r`Ngoại tiếp: giao ba đường trung trực (cách đều ba đỉnh); nội tiếp: giao ba đường phân giác (cách đều ba cạnh).`,
        },
        {
          slug: 'ban-kinh-bang-canh-huyen',
          label: 'Cho bán kính bằng cả cạnh huyền',
          wrongExample: r`$R = BC = 10$ cm`,
          tip: r`Tâm là trung điểm cạnh huyền nên $R = \frac{BC}{2} = 5$ cm.`,
        },
      ],
    },
    {
      slug: 'tam-giac-deu',
      title: 'Tính bán kính đường tròn ngoại tiếp và nội tiếp tam giác đều',
      description: r`Với tam giác đều cạnh $a$: đường cao $h = \frac{a\sqrt{3}}{2}$, $R = \frac{2}{3}h = \frac{a\sqrt{3}}{3}$, $r = \frac{1}{3}h = \frac{a\sqrt{3}}{6}$.`,
      examplePattern: r`Tính bán kính đường tròn ngoại tiếp và đường tròn nội tiếp tam giác đều cạnh $6$ cm.`,
      errors: [
        {
          slug: 'dao-ban-kinh-ngoai-noi',
          label: 'Đảo công thức bán kính ngoại tiếp và nội tiếp',
          wrongExample: r`$R = \frac{a\sqrt{3}}{6} = \sqrt{3}$ cm`,
          tip: r`Đường tròn ngoại tiếp lớn hơn: $R = \frac{a\sqrt{3}}{3} = 2\sqrt{3}$ cm, còn $r = \frac{a\sqrt{3}}{6} = \sqrt{3}$ cm.`,
        },
        {
          slug: 'lay-hai-phan-ba-canh',
          label: 'Lấy hai phần ba cạnh thay vì hai phần ba đường cao',
          wrongExample: r`$R = \frac{2}{3} \cdot 6 = 4$ cm`,
          tip: r`Tâm là trọng tâm nên $R$ bằng $\frac{2}{3}$ đường cao: $h = 3\sqrt{3}$, $R = 2\sqrt{3}$ cm.`,
        },
      ],
    },
    {
      slug: 'da-giac-deu',
      title: 'Tính góc của đa giác đều và xác định phép quay giữ nguyên đa giác đều',
      description: r`Mỗi góc của $n$-giác đều bằng $\frac{(n - 2) \cdot 180^\circ}{n}$; phép quay tâm $O$ giữ nguyên $n$-giác đều khi góc quay là bội của $\frac{360^\circ}{n}$.`,
      examplePattern: r`Tính số đo mỗi góc của ngũ giác đều. Các phép quay tâm $O$ với góc quay nào (từ $0^\circ$ đến $360^\circ$) giữ nguyên lục giác đều tâm $O$?`,
      errors: [
        {
          slug: 'nham-goc-o-tam',
          label: 'Nhầm góc của đa giác đều với góc ở tâm',
          wrongExample: r`Mỗi góc của ngũ giác đều bằng $\frac{360^\circ}{5} = 72^\circ$`,
          tip: r`$72^\circ$ là góc ở tâm; tổng các góc của ngũ giác là $3 \cdot 180^\circ = 540^\circ$, mỗi góc $108^\circ$.`,
        },
        {
          slug: 'goc-quay-sai',
          label: 'Chọn góc quay không phải bội của 360°/n',
          wrongExample: r`Phép quay $45^\circ$ giữ nguyên lục giác đều`,
          tip: r`Với lục giác đều, góc quay phải là bội của $\frac{360^\circ}{6} = 60^\circ$: $60^\circ, 120^\circ, \ldots, 360^\circ$.`,
        },
      ],
    },
  ],
}
