import type { TopicDef } from '../../types'

const r = String.raw

export const cungVaDay: TopicDef = {
  slug: 'cung-va-day',
  title: 'Đường tròn, cung và dây, độ dài cung và diện tích hình quạt',
  skills: [
    {
      slug: 'vi-tri-diem',
      title: 'Xác định vị trí của một điểm đối với đường tròn',
      description: r`So sánh khoảng cách $OM$ với bán kính $R$: $OM < R$ thì điểm nằm trong, $OM = R$ thì nằm trên, $OM > R$ thì nằm ngoài đường tròn.`,
      examplePattern: r`Cho đường tròn $(O; 5 \text{ cm})$ và điểm $M$ với $OM = 4$ cm. Điểm $M$ nằm ở đâu so với đường tròn?`,
      errors: [
        {
          slug: 'so-sanh-nguoc',
          label: 'So sánh đúng nhưng kết luận ngược vị trí',
          wrongExample: r`$OM = 4 < 5$ nên $M$ nằm ngoài đường tròn`,
          tip: r`Khoảng cách tới tâm nhỏ hơn bán kính thì điểm ở bên trong: $M$ nằm trong đường tròn.`,
        },
        {
          slug: 'so-voi-duong-kinh',
          label: 'So khoảng cách với đường kính thay vì bán kính',
          wrongExample: r`Đường kính $10$ cm, $OM = 6$ cm $< 10$ cm nên $M$ nằm trong đường tròn`,
          tip: r`So với bán kính $R = 5$ cm: $6 > 5$ nên $M$ nằm ngoài đường tròn.`,
        },
      ],
    },
    {
      slug: 'day-va-duong-kinh',
      title: 'So sánh dây và đường kính của đường tròn',
      description: r`Đường kính là dây lớn nhất của đường tròn (bằng $2R$); dây đi qua tâm là đường kính.`,
      examplePattern: r`Đường tròn $(O; 5 \text{ cm})$ có dây $AB$. Độ dài $AB$ lớn nhất là bao nhiêu? Có dây nào dài $12$ cm không?`,
      errors: [
        {
          slug: 'day-dai-hon-duong-kinh',
          label: 'Cho dây dài hơn đường kính',
          wrongExample: r`Đường tròn bán kính $5$ cm có dây $AB = 12$ cm`,
          tip: r`Dây lớn nhất là đường kính $2R = 10$ cm nên không có dây dài $12$ cm.`,
        },
        {
          slug: 'day-qua-tam-bang-ban-kinh',
          label: 'Cho dây đi qua tâm bằng bán kính',
          wrongExample: r`Dây $AB$ đi qua tâm $O$ có độ dài $5$ cm`,
          tip: r`Dây đi qua tâm là đường kính: $AB = 2R = 10$ cm.`,
        },
      ],
    },
    {
      slug: 'goc-o-tam',
      title: 'Tính số đo cung nhờ góc ở tâm',
      description: r`Số đo cung nhỏ bằng số đo góc ở tâm chắn cung đó; số đo cung lớn bằng $360^\circ$ trừ số đo cung nhỏ.`,
      examplePattern: r`Cho đường tròn $(O)$ có $\widehat{AOB} = 70^\circ$. Tính số đo cung nhỏ $AB$ và cung lớn $AB$.`,
      errors: [
        {
          slug: 'cung-lon-tru-180',
          label: 'Lấy 180° trừ cung nhỏ để ra cung lớn',
          wrongExample: r`Số đo cung lớn $AB$ là $180^\circ - 70^\circ = 110^\circ$`,
          tip: r`Cả đường tròn là $360^\circ$: cung lớn $AB$ bằng $360^\circ - 70^\circ = 290^\circ$.`,
        },
        {
          slug: 'cung-bang-nua-goc',
          label: 'Cho số đo cung bằng nửa góc ở tâm',
          wrongExample: r`Số đo cung nhỏ $AB$ là $35^\circ$`,
          tip: r`Cung nhỏ bằng đúng góc ở tâm: $70^\circ$; “nửa số đo cung” là góc nội tiếp.`,
        },
      ],
    },
    {
      slug: 'do-dai-cung',
      title: 'Tính độ dài cung tròn',
      description: r`Dùng $l = \frac{\pi R n}{180}$ cho cung $n^\circ$ của đường tròn bán kính $R$.`,
      examplePattern: r`Tính độ dài cung $60^\circ$ của đường tròn bán kính $6$ cm.`,
      errors: [
        {
          slug: 'dung-cong-thuc-dien-tich',
          label: 'Dùng công thức diện tích hình quạt',
          wrongExample: r`$l = \frac{\pi R^2 n}{360} = 6\pi$ cm`,
          tip: r`Độ dài cung dùng $R$, không bình phương: $l = \frac{\pi \cdot 6 \cdot 60}{180} = 2\pi$ cm.`,
        },
        {
          slug: 'chia-360',
          label: 'Chia cho 360 khi đã dùng πR',
          wrongExample: r`$l = \frac{\pi \cdot 6 \cdot 60}{360} = \pi$ cm`,
          tip: r`Chu vi $2\pi R$ ứng với $360^\circ$ nên $l = \frac{2\pi R n}{360} = \frac{\pi R n}{180} = 2\pi$ cm.`,
        },
      ],
    },
    {
      slug: 'dien-tich-quat',
      title: 'Tính diện tích hình quạt tròn',
      description: r`Dùng $S = \frac{\pi R^2 n}{360}$ hoặc $S = \frac{l R}{2}$ cho hình quạt tròn bán kính $R$, cung $n^\circ$.`,
      examplePattern: r`Tính diện tích hình quạt tròn bán kính $4$ cm, cung $90^\circ$.`,
      errors: [
        {
          slug: 'quen-binh-phuong',
          label: 'Quên bình phương bán kính',
          wrongExample: r`$S = \frac{\pi \cdot 4 \cdot 90}{360} = \pi \text{ cm}^2$`,
          tip: r`Diện tích dùng $R^2$: $S = \frac{\pi \cdot 16 \cdot 90}{360} = 4\pi \text{ cm}^2$.`,
        },
        {
          slug: 'chia-180',
          label: 'Chia cho 180 như công thức độ dài cung',
          wrongExample: r`$S = \frac{\pi R^2 n}{180} = 8\pi \text{ cm}^2$`,
          tip: r`Hình tròn $\pi R^2$ ứng với $360^\circ$: $S = \frac{\pi R^2 n}{360} = 4\pi \text{ cm}^2$.`,
        },
      ],
    },
    {
      slug: 'vanh-khuyen',
      title: 'Tính diện tích hình vành khuyên',
      description: r`Diện tích hình vành khuyên giới hạn bởi hai đường tròn đồng tâm bán kính $R > r$ là $\pi(R^2 - r^2)$.`,
      examplePattern: r`Tính diện tích hình vành khuyên giới hạn bởi hai đường tròn đồng tâm bán kính $5$ cm và $3$ cm.`,
      errors: [
        {
          slug: 'binh-phuong-hieu',
          label: 'Bình phương hiệu hai bán kính',
          wrongExample: r`$S = \pi (5 - 3)^2 = 4\pi \text{ cm}^2$`,
          tip: r`Lấy hình tròn lớn trừ hình tròn nhỏ: $\pi(5^2 - 3^2) = 16\pi \text{ cm}^2$.`,
        },
        {
          slug: 'cong-hai-hinh-tron',
          label: 'Cộng diện tích hai hình tròn',
          wrongExample: r`$S = \pi \cdot 5^2 + \pi \cdot 3^2 = 34\pi \text{ cm}^2$`,
          tip: r`Vành khuyên là phần còn lại sau khi bỏ hình tròn nhỏ, nên phải trừ: $16\pi \text{ cm}^2$.`,
        },
      ],
    },
  ],
}
